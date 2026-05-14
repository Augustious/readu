import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';

import { config } from './config.js';
import { contentRoutes } from './routes/contentRoutes.js';
import { feedRoutes } from './routes/feedRoutes.js';
import { recordingRoutes } from './routes/recordingRoutes.js';
import { sessionRoutes } from './routes/sessionRoutes.js';
import { ok } from './types/api.js';

const app = new Hono();

app.use(
  '*',
  cors({
    origin: (origin) => {
      if (!origin) return origin;
      const allowed = [
        'http://localhost:8081',
        'http://localhost:19006',
        'http://192.168.0.105:8081',
        'http://192.168.0.105:19006',
      ];
      return allowed.includes(origin) ? origin : null;
    },
    allowMethods: ['GET', 'POST', 'OPTIONS'],
  }),
);

app.get('/health', (context) => {
  return context.json(
    ok({
      status: 'ok',
      service: 'readu-api',
      timestamp: new Date().toISOString(),
    }),
  );
});

app.route('/', contentRoutes);
app.route('/', feedRoutes);
app.route('/', recordingRoutes);
app.route('/', sessionRoutes);

app.onError((error, context) => {
  console.error(error);
  return context.json(
    {
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Unexpected server error.',
      },
    },
    500,
  );
});

serve(
  {
    fetch: app.fetch,
    port: config.port,
  },
  (info) => {
    console.log(`ReadU API listening on http://localhost:${info.port}`);
  },
);
