import { Hono } from 'hono';

import {
  getFeed,
  getFeedItemById,
  getReaderRecordings,
} from '../services/feedService.js';
import { ok } from '../types/api.js';

export const feedRoutes = new Hono();

feedRoutes.get('/feed', async (context) => {
  return context.json(ok(await getFeed()));
});

feedRoutes.get('/feed/:id', async (context) => {
  const item = await getFeedItemById(context.req.param('id'));
  if (!item) {
    return context.json(
      { error: { code: 'NOT_FOUND', message: 'Feed item was not found.' } },
      404,
    );
  }

  return context.json(ok(item));
});

feedRoutes.get('/readers/:id/recordings', async (context) => {
  return context.json(ok(await getReaderRecordings(context.req.param('id'))));
});
