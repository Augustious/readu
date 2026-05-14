import { Hono } from 'hono';
import { z } from 'zod';

import {
  completeRecordingUploadSession,
  createRecordingUploadSession,
  deleteRecording,
  likeRecording,
  publishRecording,
  unlikeRecording,
} from '../services/recordingService.js';
import { ok } from '../types/api.js';

const createUploadSessionSchema = z.object({
  cardId: z.string().min(1),
  readerId: z.string().min(1).optional(),
  clientRequestId: z.string().min(8),
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().positive().max(50 * 1024 * 1024),
  durationSeconds: z.number().int().positive().max(10 * 60),
});

const publishRecordingSchema = z.object({
  uploadSessionId: z.string().min(1),
  readerId: z.string().min(1).optional(),
  clientRequestId: z.string().min(8),
  excerpt: z.string().max(280).optional(),
});

const likeRecordingSchema = z.object({
  userId: z.string().min(1).optional(),
  clientRequestId: z.string().min(8),
});

export const recordingRoutes = new Hono();

recordingRoutes.post('/recording-upload-sessions', async (context) => {
  const payload = createUploadSessionSchema.safeParse(await context.req.json());

  if (!payload.success) {
    return context.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: payload.error.issues[0]?.message ?? 'Invalid request.',
        },
      },
      400,
    );
  }

  const userId = getDevUserId(context.req.header('x-readu-user-id'), payload.data.readerId);

  return context.json(
    ok(await createRecordingUploadSession({ ...payload.data, readerId: userId })),
    201,
  );
});

recordingRoutes.post('/recordings/publish', async (context) => {
  const payload = publishRecordingSchema.safeParse(await context.req.json());

  if (!payload.success) {
    return context.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: payload.error.issues[0]?.message ?? 'Invalid request.',
        },
      },
      400,
    );
  }

  const userId = getDevUserId(context.req.header('x-readu-user-id'), payload.data.readerId);
  const recording = await publishRecording({ ...payload.data, readerId: userId });
  if (!recording) {
    return context.json(
      { error: { code: 'NOT_FOUND', message: 'Recording was not found.' } },
      404,
    );
  }

  return context.json(ok(recording), 201);
});

recordingRoutes.post('/recording-upload-sessions/:id/complete', async (context) => {
  const userId = getDevUserId(context.req.header('x-readu-user-id'));

  return context.json(
    ok(
      await completeRecordingUploadSession({
        readerId: userId,
        uploadSessionId: context.req.param('id'),
      }),
    ),
  );
});

recordingRoutes.post('/recordings/:id/like', async (context) => {
  const payload = likeRecordingSchema.safeParse(await context.req.json());

  if (!payload.success) {
    return context.json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: payload.error.issues[0]?.message ?? 'Invalid request.',
        },
      },
      400,
    );
  }

  const userId = getDevUserId(context.req.header('x-readu-user-id'), payload.data.userId);

  return context.json(
    ok(
      await likeRecording({
        recordingId: context.req.param('id'),
        ...payload.data,
        userId,
      }),
    ),
  );
});

recordingRoutes.delete('/recordings/:id/like', async (context) => {
  const userId = getDevUserId(context.req.header('x-readu-user-id'));

  return context.json(
    ok(
      await unlikeRecording({
        recordingId: context.req.param('id'),
        userId,
      }),
    ),
  );
});

recordingRoutes.delete('/recordings/:id', async (context) => {
  const userId = getDevUserId(context.req.header('x-readu-user-id'));
  const result = await deleteRecording({
    recordingId: context.req.param('id'),
    userId,
  });

  if (!result) {
    return context.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Recording was not found or cannot be deleted.',
        },
      },
      404,
    );
  }

  return context.json(ok(result));
});

function getDevUserId(headerUserId?: string, bodyUserId?: string) {
  return headerUserId ?? bodyUserId ?? 'user-sora';
}
