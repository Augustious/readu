import { Hono } from 'hono';

import { getUserById, getUsers } from '../services/userService.js';
import { ok } from '../types/api.js';

export const sessionRoutes = new Hono();

sessionRoutes.get('/users', async (context) => {
  return context.json(ok(await getUsers()));
});

sessionRoutes.get('/session/me', async (context) => {
  const userId = context.req.header('x-readu-user-id') ?? 'user-sora';
  const user = await getUserById(userId);

  if (!user) {
    return context.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Session user was not found.',
        },
      },
      404,
    );
  }

  return context.json(ok(user));
});
