import { pool } from '../db/pool.js';

type FeedRow = {
  id: string;
  card_id: string;
  title: string;
  full_text: string;
  excerpt: string;
  reader_id: string;
  reader_name: string;
  reader_handle: string;
  like_count: number;
  duration_seconds: number;
  level: string;
  character_count: number;
  audio_url: string | null;
  published_at: string;
};

function mapFeedItem(row: FeedRow) {
  return {
    id: row.id,
    cardId: row.card_id,
    title: row.title,
    excerpt: row.excerpt,
    fullText: row.full_text,
    reader: {
      id: row.reader_id,
      name: row.reader_name,
      handle: row.reader_handle,
    },
    likes: row.like_count,
    duration: `${row.duration_seconds}s`,
    level: row.level,
    characterCount: row.character_count,
    audioUrl: row.audio_url,
    publishedAt: row.published_at,
  };
}

async function getBaseFeedQuery(
  whereClause = '',
  params: unknown[] = [],
  limit = 20,
) {
  const result = await pool.query<FeedRow>(
    `
      SELECT
        recordings.id,
        recordings.card_id,
        literary_works.title,
        reading_cards.original_text AS full_text,
        recordings.excerpt,
        users.id AS reader_id,
        users.display_name AS reader_name,
        users.handle AS reader_handle,
        recordings.like_count,
        recordings.duration_seconds,
        reading_cards.level,
        reading_cards.character_count,
        recordings.audio_url,
        recordings.published_at::TEXT AS published_at
      FROM recordings
      JOIN reading_cards ON reading_cards.id = recordings.card_id
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      JOIN users ON users.id = recordings.reader_id
      WHERE recordings.status = 'published'
      ${whereClause}
      ORDER BY recordings.published_at DESC
      LIMIT ${limit}
    `,
    params,
  );

  return result.rows;
}

export async function getFeed() {
  const rows = await getBaseFeedQuery();
  return rows.map(mapFeedItem);
}

export async function getFeedItemById(id: string) {
  const rows = await getBaseFeedQuery('AND recordings.id = $1', [id], 1);
  const item = rows[0];
  if (!item) return null;

  return {
    ...mapFeedItem(item),
    otherReadings: await getReaderRecordings(item.reader_id, id),
  };
}

export async function getReaderRecordings(readerId: string, excludeId?: string) {
  const params = excludeId ? [readerId, excludeId] : [readerId];
  const excludeClause = excludeId ? 'AND recordings.id <> $2' : '';
  const rows = await getBaseFeedQuery(
    `AND recordings.reader_id = $1 ${excludeClause}`,
    params,
    10,
  );

  return rows.map(mapFeedItem);
}
