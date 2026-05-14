import { randomUUID } from 'node:crypto';

import { pool } from '../db/pool.js';
import { createUploadTarget } from '../providers/storageProvider.js';
import { getFeedItemById } from './feedService.js';

type CreateUploadSessionInput = {
  cardId: string;
  readerId: string;
  clientRequestId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
};

type PublishRecordingInput = {
  uploadSessionId: string;
  readerId: string;
  clientRequestId: string;
  excerpt?: string;
};

type CompleteUploadSessionInput = {
  uploadSessionId: string;
  readerId: string;
};

type LikeRecordingInput = {
  recordingId: string;
  userId: string;
  clientRequestId: string;
};

type DeleteRecordingInput = {
  recordingId: string;
  userId: string;
};

export async function createRecordingUploadSession(
  input: CreateUploadSessionInput,
) {
  const existing = await pool.query<{
    id: string;
    draft_id: string;
    audio_asset_id: string;
    upload_url: string;
    expires_at: string;
    status: string;
  }>(
    `
      SELECT id, draft_id, audio_asset_id, upload_url, expires_at::TEXT, status
      FROM upload_sessions
      WHERE reader_id = $1 AND client_request_id = $2
      LIMIT 1
    `,
    [input.readerId, input.clientRequestId],
  );

  if (existing.rows[0]) {
    return mapUploadSession(existing.rows[0]);
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await assertExists(client, 'users', input.readerId, 'Reader');
    await assertExists(client, 'reading_cards', input.cardId, 'Reading card');

    const audioAssetId = `audio-${randomUUID()}`;
    const draftId = `draft-${randomUUID()}`;
    const uploadSessionId = `upload-${randomUUID()}`;
    const uploadTarget = await createUploadTarget({
      audioAssetId,
      fileName: input.fileName,
      mimeType: input.mimeType,
      ownerId: input.readerId,
    });

    await client.query(
      `
        INSERT INTO audio_assets (
          id,
          owner_id,
          storage_key,
          original_file_name,
          mime_type,
          size_bytes,
          duration_seconds,
          public_url
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `,
      [
        audioAssetId,
        input.readerId,
        uploadTarget.storageKey,
        input.fileName,
        input.mimeType,
        input.sizeBytes,
        input.durationSeconds,
        uploadTarget.publicUrl,
      ],
    );

    await client.query(
      `
        INSERT INTO recording_drafts (id, card_id, reader_id, audio_asset_id)
        VALUES ($1, $2, $3, $4)
      `,
      [draftId, input.cardId, input.readerId, audioAssetId],
    );

    const session = await client.query<{
      id: string;
      draft_id: string;
      audio_asset_id: string;
      upload_url: string;
      expires_at: string;
      status: string;
    }>(
      `
        INSERT INTO upload_sessions (
          id,
          draft_id,
          audio_asset_id,
          reader_id,
          client_request_id,
          upload_url,
          expires_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, NOW() + INTERVAL '15 minutes')
        RETURNING id, draft_id, audio_asset_id, upload_url, expires_at::TEXT, status
      `,
      [
        uploadSessionId,
        draftId,
        audioAssetId,
        input.readerId,
        input.clientRequestId,
        uploadTarget.uploadUrl,
      ],
    );

    await client.query('COMMIT');

    return mapUploadSession(session.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function completeRecordingUploadSession(
  input: CompleteUploadSessionInput,
) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const session = await client.query<{
      id: string;
      draft_id: string;
      audio_asset_id: string;
      reader_id: string;
      upload_url: string;
      expires_at: string;
      status: string;
    }>(
      `
        SELECT
          id,
          draft_id,
          audio_asset_id,
          reader_id,
          upload_url,
          expires_at::TEXT,
          status
        FROM upload_sessions
        WHERE id = $1
        FOR UPDATE
      `,
      [input.uploadSessionId],
    );

    const uploadSession = session.rows[0];
    if (!uploadSession) {
      throw new Error('Upload session was not found.');
    }

    if (uploadSession.reader_id !== input.readerId) {
      throw new Error('Upload session does not belong to this reader.');
    }

    await client.query(
      `
        UPDATE audio_assets
        SET status = 'uploaded', updated_at = NOW()
        WHERE id = $1
      `,
      [uploadSession.audio_asset_id],
    );

    await client.query(
      `
        UPDATE recording_drafts
        SET status = 'ready_to_publish', updated_at = NOW()
        WHERE id = $1
      `,
      [uploadSession.draft_id],
    );

    const completed = await client.query<{
      id: string;
      draft_id: string;
      audio_asset_id: string;
      upload_url: string;
      expires_at: string;
      status: string;
    }>(
      `
        UPDATE upload_sessions
        SET status = 'completed'
        WHERE id = $1
        RETURNING id, draft_id, audio_asset_id, upload_url, expires_at::TEXT, status
      `,
      [uploadSession.id],
    );

    await client.query('COMMIT');

    return mapUploadSession(completed.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function publishRecording(input: PublishRecordingInput) {
  const existing = await pool.query<{ id: string }>(
    `
      SELECT id
      FROM recordings
      WHERE reader_id = $1 AND client_request_id = $2
      LIMIT 1
    `,
    [input.readerId, input.clientRequestId],
  );

  if (existing.rows[0]) {
    return getFeedItemById(existing.rows[0].id);
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const session = await client.query<{
      id: string;
      draft_id: string;
      audio_asset_id: string;
      reader_id: string;
      card_id: string;
      original_text: string;
      duration_seconds: number;
      public_url: string | null;
      asset_status: string;
      draft_status: string;
      upload_status: string;
    }>(
      `
        SELECT
          upload_sessions.id,
          upload_sessions.draft_id,
          upload_sessions.audio_asset_id,
          upload_sessions.reader_id,
          recording_drafts.card_id,
          reading_cards.original_text,
          audio_assets.duration_seconds,
          audio_assets.public_url,
          audio_assets.status AS asset_status,
          recording_drafts.status AS draft_status,
          upload_sessions.status AS upload_status
        FROM upload_sessions
        JOIN recording_drafts ON recording_drafts.id = upload_sessions.draft_id
        JOIN audio_assets ON audio_assets.id = upload_sessions.audio_asset_id
        JOIN reading_cards ON reading_cards.id = recording_drafts.card_id
        WHERE upload_sessions.id = $1
        FOR UPDATE
      `,
      [input.uploadSessionId],
    );

    const uploadSession = session.rows[0];
    if (!uploadSession) {
      throw new Error('Upload session was not found.');
    }

    if (uploadSession.reader_id !== input.readerId) {
      throw new Error('Upload session does not belong to this reader.');
    }

    if (
      uploadSession.upload_status !== 'completed' ||
      uploadSession.draft_status !== 'ready_to_publish' ||
      uploadSession.asset_status !== 'uploaded'
    ) {
      throw new Error('Recording audio must be uploaded before publishing.');
    }

    const recordingId = `rec-${randomUUID()}`;
    const excerpt = input.excerpt ?? uploadSession.original_text.slice(0, 120);

    await client.query(
      `
        UPDATE audio_assets
        SET status = 'ready', updated_at = NOW()
        WHERE id = $1
      `,
      [uploadSession.audio_asset_id],
    );

    await client.query(
      `
        UPDATE upload_sessions
        SET status = 'completed'
        WHERE id = $1
      `,
      [uploadSession.id],
    );

    await client.query(
      `
        UPDATE recording_drafts
        SET status = 'published', updated_at = NOW()
        WHERE id = $1
      `,
      [uploadSession.draft_id],
    );

    await client.query(
      `
        INSERT INTO recordings (
          id,
          card_id,
          reader_id,
          audio_asset_id,
          upload_session_id,
          client_request_id,
          excerpt,
          duration_seconds,
          audio_url,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'published')
      `,
      [
        recordingId,
        uploadSession.card_id,
        input.readerId,
        uploadSession.audio_asset_id,
        uploadSession.id,
        input.clientRequestId,
        excerpt,
        uploadSession.duration_seconds,
        uploadSession.public_url,
      ],
    );

    await client.query('COMMIT');

    return getFeedItemById(recordingId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function likeRecording(input: LikeRecordingInput) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await assertExists(client, 'recordings', input.recordingId, 'Recording');
    await assertExists(client, 'users', input.userId, 'User');

    const reaction = await client.query<{ id: string }>(
      `
        INSERT INTO reactions (
          id,
          recording_id,
          user_id,
          type,
          client_request_id
        )
        VALUES ($1, $2, $3, 'like', $4)
        ON CONFLICT (recording_id, user_id, type) DO NOTHING
        RETURNING id
      `,
      [`reaction-${randomUUID()}`, input.recordingId, input.userId, input.clientRequestId],
    );

    if (reaction.rowCount && reaction.rowCount > 0) {
      await client.query(
        `
          UPDATE recordings
          SET like_count = like_count + 1
          WHERE id = $1
        `,
        [input.recordingId],
      );
    }

    const count = await client.query<{ like_count: number }>(
      `
        SELECT like_count
        FROM recordings
        WHERE id = $1
      `,
      [input.recordingId],
    );

    await client.query('COMMIT');

    return {
      recordingId: input.recordingId,
      liked: true,
      likeCount: count.rows[0]?.like_count ?? 0,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function unlikeRecording(input: Omit<LikeRecordingInput, 'clientRequestId'>) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await assertExists(client, 'recordings', input.recordingId, 'Recording');
    await assertExists(client, 'users', input.userId, 'User');

    const reaction = await client.query<{ id: string }>(
      `
        DELETE FROM reactions
        WHERE recording_id = $1
          AND user_id = $2
          AND type = 'like'
        RETURNING id
      `,
      [input.recordingId, input.userId],
    );

    if (reaction.rowCount && reaction.rowCount > 0) {
      await client.query(
        `
          UPDATE recordings
          SET like_count = GREATEST(like_count - 1, 0)
          WHERE id = $1
        `,
        [input.recordingId],
      );
    }

    const count = await client.query<{ like_count: number }>(
      `
        SELECT like_count
        FROM recordings
        WHERE id = $1
      `,
      [input.recordingId],
    );

    await client.query('COMMIT');

    return {
      recordingId: input.recordingId,
      liked: false,
      likeCount: count.rows[0]?.like_count ?? 0,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteRecording(input: DeleteRecordingInput) {
  const result = await pool.query<{ id: string }>(
    `
      UPDATE recordings
      SET status = 'hidden'
      WHERE id = $1
        AND reader_id = $2
        AND status = 'published'
      RETURNING id
    `,
    [input.recordingId, input.userId],
  );

  if (!result.rows[0]) {
    return null;
  }

  return {
    deleted: true,
    recordingId: input.recordingId,
  };
}

function mapUploadSession(row: {
  id: string;
  draft_id: string;
  audio_asset_id: string;
  upload_url: string;
  expires_at: string;
  status: string;
}) {
  return {
    id: row.id,
    draftId: row.draft_id,
    audioAssetId: row.audio_asset_id,
    uploadUrl: row.upload_url,
    expiresAt: row.expires_at,
    status: row.status,
  };
}

async function assertExists(
  client: Pick<typeof pool, 'query'>,
  tableName: 'recordings' | 'reading_cards' | 'users',
  id: string,
  label: string,
) {
  const result = await client.query(`SELECT id FROM ${tableName} WHERE id = $1`, [
    id,
  ]);

  if (!result.rows[0]) {
    throw new Error(`${label} was not found.`);
  }
}
