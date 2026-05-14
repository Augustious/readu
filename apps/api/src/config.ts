import 'dotenv/config';

function getDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL is required in production.');
  }

  return 'postgres://localhost:5432/readu';
}

export const config = {
  databaseUrl: getDatabaseUrl(),
  port: Number(process.env.PORT ?? 4000),
} as const;
