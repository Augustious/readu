import { randomUUID } from 'node:crypto';

import { pool } from '../db/pool.js';

type VocabularyRow = {
  term: string;
  pinyin: string | null;
  definition: string;
  example: string | null;
};

type CardRow = {
  id: string;
  title: string;
  author: string;
  genre: string;
  period: string | null;
  level: string;
  original_text: string;
  pinyin: string | null;
  translation: string | null;
  context: string;
  character_count: number;
};

function mapCard(row: CardRow, vocabulary: VocabularyRow[]) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    genre: row.genre,
    period: row.period,
    level: row.level,
    original: row.original_text,
    pinyin: row.pinyin,
    translation: row.translation,
    context: row.context,
    characterCount: row.character_count,
    vocabulary: vocabulary.map((item) => ({
      term: item.term,
      pinyin: item.pinyin,
      definition: item.definition,
      example: item.example,
    })),
  };
}

async function getVocabulary(cardId: string) {
  const result = await pool.query<VocabularyRow>(
    `
      SELECT term, pinyin, definition, example
      FROM vocabulary_items
      WHERE card_id = $1
      ORDER BY id ASC
    `,
    [cardId],
  );

  return result.rows;
}

export async function getTodayCard() {
  const result = await pool.query<CardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        literary_works.period,
        reading_cards.level,
        reading_cards.original_text,
        reading_cards.pinyin,
        reading_cards.translation,
        reading_cards.context,
        reading_cards.character_count
      FROM reading_cards
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      WHERE reading_cards.is_today = TRUE
      ORDER BY reading_cards.published_at DESC
      LIMIT 1
    `,
  );

  const card = result.rows[0];
  if (!card) return null;

  return mapCard(card, await getVocabulary(card.id));
}

export async function getReadingCardsByLevel(level?: string) {
  const params = level ? [level] : [];
  const levelClause = level ? 'WHERE reading_cards.level = $1' : '';
  const result = await pool.query<CardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        literary_works.period,
        reading_cards.level,
        reading_cards.original_text,
        reading_cards.pinyin,
        reading_cards.translation,
        reading_cards.context,
        reading_cards.character_count
      FROM reading_cards
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      ${levelClause}
      ORDER BY reading_cards.published_at DESC
      LIMIT 20
    `,
    params,
  );

  return Promise.all(
    result.rows.map(async (card) =>
      mapCard(card, await getVocabulary(card.id)),
    ),
  );
}

export async function getReadingCardById(id: string) {
  const result = await pool.query<CardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        literary_works.period,
        reading_cards.level,
        reading_cards.original_text,
        reading_cards.pinyin,
        reading_cards.translation,
        reading_cards.context,
        reading_cards.character_count
      FROM reading_cards
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      WHERE reading_cards.id = $1
      LIMIT 1
    `,
    [id],
  );

  const card = result.rows[0];
  if (!card) return null;

  return mapCard(card, await getVocabulary(card.id));
}

export async function getRandomReadingCard(excludedCardId?: string) {
  const params = excludedCardId ? [excludedCardId] : [];
  const excludeClause = excludedCardId ? 'WHERE reading_cards.id <> $1' : '';
  const result = await pool.query<CardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        literary_works.period,
        reading_cards.level,
        reading_cards.original_text,
        reading_cards.pinyin,
        reading_cards.translation,
        reading_cards.context,
        reading_cards.character_count
      FROM reading_cards
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      ${excludeClause}
      ORDER BY RANDOM()
      LIMIT 1
    `,
    params,
  );

  const card = result.rows[0];
  if (!card) return null;

  return mapCard(card, await getVocabulary(card.id));
}

export async function getHanRecommendation() {
  const result = await pool.query<CardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        literary_works.period,
        reading_cards.level,
        reading_cards.original_text,
        reading_cards.pinyin,
        reading_cards.translation,
        reading_cards.context,
        reading_cards.character_count
      FROM reading_cards
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      WHERE reading_cards.is_han_recommendation = TRUE
      ORDER BY reading_cards.published_at DESC
      LIMIT 1
    `,
  );

  const card = result.rows[0];
  if (!card) return null;

  return mapCard(card, await getVocabulary(card.id));
}

export async function getCollections() {
  const result = await pool.query<{
    id: string;
    title: string;
    description: string;
    theme: string;
    card_count: number;
  }>(
    `
      SELECT
        content_collections.id,
        content_collections.title,
        content_collections.description,
        content_collections.theme,
        COUNT(collection_cards.card_id)::INT AS card_count
      FROM content_collections
      LEFT JOIN collection_cards ON collection_cards.collection_id = content_collections.id
      GROUP BY content_collections.id
      ORDER BY content_collections.sort_order ASC
    `,
  );

  return result.rows.map((row) => ({
    cardCount: row.card_count,
    description: row.description,
    id: row.id,
    theme: row.theme,
    title: row.title,
  }));
}

export async function getCollectionCards(collectionId: string) {
  const result = await pool.query<CardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        literary_works.period,
        reading_cards.level,
        reading_cards.original_text,
        reading_cards.pinyin,
        reading_cards.translation,
        reading_cards.context,
        reading_cards.character_count
      FROM collection_cards
      JOIN reading_cards ON reading_cards.id = collection_cards.card_id
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      WHERE collection_cards.collection_id = $1
      ORDER BY collection_cards.sort_order ASC
    `,
    [collectionId],
  );

  return Promise.all(
    result.rows.map(async (card) =>
      mapCard(card, await getVocabulary(card.id)),
    ),
  );
}

export async function upsertReadingProgress(input: {
  cardId: string;
  status: 'started' | 'completed';
  userId: string;
}) {
  await pool.query(
    `
      INSERT INTO user_card_progress (id, user_id, card_id, status, last_read_at)
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT (user_id, card_id)
      DO UPDATE SET status = EXCLUDED.status, last_read_at = NOW()
    `,
    [`progress-${randomUUID()}`, input.userId, input.cardId, input.status],
  );

  return {
    cardId: input.cardId,
    status: input.status,
    userId: input.userId,
  };
}

type SlimCardRow = {
  id: string;
  title: string;
  author: string;
  genre: string;
  level: string;
  character_count: number;
};

function mapSlimCard(row: SlimCardRow) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    genre: row.genre,
    level: row.level,
    characterCount: row.character_count,
  };
}

export async function getCollectionById(id: string) {
  const metaResult = await pool.query<{
    id: string;
    title: string;
    description: string;
    theme: string;
  }>(
    `
      SELECT id, title, description, theme
      FROM content_collections
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );

  const meta = metaResult.rows[0];
  if (!meta) return null;

  const cardsResult = await pool.query<SlimCardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        reading_cards.level,
        reading_cards.character_count
      FROM collection_cards
      JOIN reading_cards ON reading_cards.id = collection_cards.card_id
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      WHERE collection_cards.collection_id = $1
      ORDER BY collection_cards.sort_order ASC
    `,
    [id],
  );

  return {
    cards: cardsResult.rows.map(mapSlimCard),
    description: meta.description,
    id: meta.id,
    theme: meta.theme,
    title: meta.title,
  };
}

export async function getBookmarks(userId: string) {
  const result = await pool.query<SlimCardRow>(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        reading_cards.level,
        reading_cards.character_count
      FROM user_card_bookmarks
      JOIN reading_cards ON reading_cards.id = user_card_bookmarks.card_id
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      WHERE user_card_bookmarks.user_id = $1
      ORDER BY user_card_bookmarks.created_at DESC
    `,
    [userId],
  );

  return result.rows.map(mapSlimCard);
}

export async function getReadingHistory(userId: string) {
  const result = await pool.query<
    SlimCardRow & { status: string; last_read_at: string }
  >(
    `
      SELECT
        reading_cards.id,
        literary_works.title,
        literary_works.author,
        literary_works.genre,
        reading_cards.level,
        reading_cards.character_count,
        user_card_progress.status,
        user_card_progress.last_read_at
      FROM user_card_progress
      JOIN reading_cards ON reading_cards.id = user_card_progress.card_id
      JOIN literary_works ON literary_works.id = reading_cards.work_id
      WHERE user_card_progress.user_id = $1
      ORDER BY user_card_progress.last_read_at DESC
    `,
    [userId],
  );

  return result.rows.map((row) => ({
    card: mapSlimCard(row),
    lastReadAt: row.last_read_at,
    status: row.status as 'started' | 'completed',
  }));
}

export async function toggleBookmark(input: { cardId: string; userId: string }) {
  const existing = await pool.query<{ id: string }>(
    `
      SELECT id
      FROM user_card_bookmarks
      WHERE user_id = $1 AND card_id = $2
      LIMIT 1
    `,
    [input.userId, input.cardId],
  );

  if (existing.rows[0]) {
    await pool.query('DELETE FROM user_card_bookmarks WHERE id = $1', [
      existing.rows[0].id,
    ]);

    return { bookmarked: false, cardId: input.cardId };
  }

  await pool.query(
    `
      INSERT INTO user_card_bookmarks (id, user_id, card_id)
      VALUES ($1, $2, $3)
    `,
    [`bookmark-${randomUUID()}`, input.userId, input.cardId],
  );

  return { bookmarked: true, cardId: input.cardId };
}
