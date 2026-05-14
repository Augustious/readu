import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import pg from 'pg';

import { config } from '../src/config.js';

const { Client } = pg;

const scriptDir = dirname(fileURLToPath(import.meta.url));
const apiRoot = resolve(scriptDir, '..');

async function runSqlFile(client: pg.Client, relativePath: string) {
  const sql = await readFile(resolve(apiRoot, relativePath), 'utf8');
  await client.query(sql);
}

async function setupDatabase() {
  const client = new Client({ connectionString: config.databaseUrl });
  await client.connect();

  try {
    await runSqlFile(client, 'sql/schema.sql');
    await runSqlFile(client, 'sql/seed.sql');
  } finally {
    await client.end();
  }
}

setupDatabase()
  .then(() => {
    console.log('Database schema and seed data are ready.');
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
