import { Hono } from 'hono';
import { z } from 'zod';

import {
  getBookmarks,
  getCollectionById,
  getCollectionCards,
  getCollections,
  getHanRecommendation,
  getReadingCardById,
  getReadingCardsByLevel,
  getReadingHistory,
  getRandomReadingCard,
  getTodayCard,
  toggleBookmark,
  upsertReadingProgress,
} from '../services/contentService.js';
import { ok } from '../types/api.js';

export const contentRoutes = new Hono();

const progressSchema = z.object({
  status: z.enum(['started', 'completed']),
  userId: z.string().min(1).optional(),
});

const bookmarkSchema = z.object({
  userId: z.string().min(1).optional(),
});

contentRoutes.get('/collections', async (context) => {
  return context.json(ok(await getCollections()));
});

contentRoutes.get('/collections/:id', async (context) => {
  const collection = await getCollectionById(context.req.param('id'));
  if (!collection) {
    return context.json(
      { error: { code: 'NOT_FOUND', message: 'Collection was not found.' } },
      404,
    );
  }

  return context.json(ok(collection));
});

contentRoutes.get('/collections/:id/cards', async (context) => {
  return context.json(ok(await getCollectionCards(context.req.param('id'))));
});

contentRoutes.get('/bookmarks', async (context) => {
  const userId = getDevUserId(context.req.header('x-readu-user-id'));
  return context.json(ok(await getBookmarks(userId)));
});

contentRoutes.get('/reading-history', async (context) => {
  const userId = getDevUserId(context.req.header('x-readu-user-id'));
  return context.json(ok(await getReadingHistory(userId)));
});

contentRoutes.get('/reading-cards', async (context) => {
  const level = context.req.query('level');

  return context.json(ok(await getReadingCardsByLevel(level)));
});

contentRoutes.get('/reading-cards/today', async (context) => {
  const card = await getTodayCard();
  if (!card) {
    return context.json(
      { error: { code: 'NOT_FOUND', message: 'Today card was not found.' } },
      404,
    );
  }

  return context.json(ok(card));
});

contentRoutes.get('/reading-cards/random', async (context) => {
  const card = await getRandomReadingCard(context.req.query('exclude'));
  if (!card) {
    return context.json(
      { error: { code: 'NOT_FOUND', message: 'Random reading card was not found.' } },
      404,
    );
  }

  return context.json(ok(card));
});

contentRoutes.post('/reading-cards/:id/progress', async (context) => {
  const payload = progressSchema.safeParse(await context.req.json());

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

  return context.json(
    ok(
      await upsertReadingProgress({
        cardId: context.req.param('id'),
        status: payload.data.status,
        userId: getDevUserId(context.req.header('x-readu-user-id'), payload.data.userId),
      }),
    ),
  );
});

contentRoutes.post('/reading-cards/:id/bookmark', async (context) => {
  const payload = bookmarkSchema.safeParse(await context.req.json());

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

  return context.json(
    ok(
      await toggleBookmark({
        cardId: context.req.param('id'),
        userId: getDevUserId(context.req.header('x-readu-user-id'), payload.data.userId),
      }),
    ),
  );
});

function getDevUserId(headerUserId?: string, bodyUserId?: string) {
  return headerUserId ?? bodyUserId ?? 'user-sora';
}

contentRoutes.get('/reading-cards/:id', async (context) => {
  const card = await getReadingCardById(context.req.param('id'));
  if (!card) {
    return context.json(
      { error: { code: 'NOT_FOUND', message: 'Reading card was not found.' } },
      404,
    );
  }

  return context.json(ok(card));
});

contentRoutes.get('/han-recommendation', async (context) => {
  const recommendation = await getHanRecommendation();
  if (!recommendation) {
    return context.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Han Characters recommendation was not found.',
        },
      },
      404,
    );
  }

  return context.json(ok(recommendation));
});
