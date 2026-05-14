import { pool } from '../db/pool.js';

type UserRow = {
  id: string;
  display_name: string;
  handle: string;
  language_level: string;
};

export async function getUsers() {
  const result = await pool.query<UserRow>(
    `
      SELECT id, display_name, handle, language_level
      FROM users
      ORDER BY display_name ASC
    `,
  );

  return result.rows.map(mapUser);
}

export async function getUserById(id: string) {
  const result = await pool.query<UserRow>(
    `
      SELECT id, display_name, handle, language_level
      FROM users
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );

  return result.rows[0] ? mapUser(result.rows[0]) : null;
}

function mapUser(row: UserRow) {
  return {
    handle: row.handle,
    id: row.id,
    languageLevel: row.language_level,
    name: row.display_name,
  };
}
