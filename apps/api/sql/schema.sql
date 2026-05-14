BEGIN;

DROP TABLE IF EXISTS reactions;
DROP TABLE IF EXISTS recordings;
DROP TABLE IF EXISTS upload_sessions;
DROP TABLE IF EXISTS recording_drafts;
DROP TABLE IF EXISTS audio_assets;
DROP TABLE IF EXISTS user_card_bookmarks;
DROP TABLE IF EXISTS user_card_progress;
DROP TABLE IF EXISTS collection_cards;
DROP TABLE IF EXISTS content_collections;
DROP TABLE IF EXISTS demonstration_audios;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS vocabulary_items;
DROP TABLE IF EXISTS reading_cards;
DROP TABLE IF EXISTS literary_works;

CREATE TABLE literary_works (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  period TEXT,
  genre TEXT NOT NULL,
  source_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reading_cards (
  id TEXT PRIMARY KEY,
  work_id TEXT NOT NULL REFERENCES literary_works(id) ON DELETE CASCADE,
  level TEXT NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  original_text TEXT NOT NULL,
  pinyin TEXT,
  translation TEXT,
  context TEXT NOT NULL,
  character_count INTEGER NOT NULL,
  is_today BOOLEAN NOT NULL DEFAULT FALSE,
  is_han_recommendation BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE demonstration_audios (
  id TEXT PRIMARY KEY,
  card_id TEXT NOT NULL REFERENCES reading_cards(id) ON DELETE CASCADE,
  voice_label TEXT NOT NULL,
  audio_url TEXT,
  duration_seconds INTEGER,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (card_id, voice_label)
);

CREATE TABLE vocabulary_items (
  id TEXT PRIMARY KEY,
  card_id TEXT NOT NULL REFERENCES reading_cards(id) ON DELETE CASCADE,
  term TEXT NOT NULL,
  pinyin TEXT,
  definition TEXT NOT NULL,
  example TEXT
);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  avatar_url TEXT,
  language_level TEXT NOT NULL DEFAULT 'Beginner',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE content_collections (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  theme TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE collection_cards (
  collection_id TEXT NOT NULL REFERENCES content_collections(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL REFERENCES reading_cards(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (collection_id, card_id)
);

CREATE TABLE user_card_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL REFERENCES reading_cards(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('started', 'completed')),
  last_read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, card_id)
);

CREATE TABLE user_card_bookmarks (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL REFERENCES reading_cards(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, card_id)
);

CREATE TABLE recordings (
  id TEXT PRIMARY KEY,
  card_id TEXT NOT NULL REFERENCES reading_cards(id) ON DELETE CASCADE,
  reader_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  audio_asset_id TEXT,
  upload_session_id TEXT UNIQUE,
  client_request_id TEXT,
  excerpt TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL,
  audio_url TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'processing', 'published', 'hidden')),
  like_count INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (reader_id, client_request_id)
);

CREATE TABLE audio_assets (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  original_file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  status TEXT NOT NULL DEFAULT 'pending_upload' CHECK (status IN ('pending_upload', 'uploaded', 'ready', 'failed')),
  public_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE recording_drafts (
  id TEXT PRIMARY KEY,
  card_id TEXT NOT NULL REFERENCES reading_cards(id) ON DELETE CASCADE,
  reader_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  audio_asset_id TEXT NOT NULL REFERENCES audio_assets(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'upload_pending' CHECK (status IN ('upload_pending', 'ready_to_publish', 'published', 'abandoned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE upload_sessions (
  id TEXT PRIMARY KEY,
  draft_id TEXT NOT NULL REFERENCES recording_drafts(id) ON DELETE CASCADE,
  audio_asset_id TEXT NOT NULL REFERENCES audio_assets(id) ON DELETE CASCADE,
  reader_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  client_request_id TEXT NOT NULL,
  upload_url TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'completed', 'expired', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (reader_id, client_request_id)
);

CREATE TABLE reactions (
  id TEXT PRIMARY KEY,
  recording_id TEXT NOT NULL REFERENCES recordings(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('like', 'bookmark')),
  client_request_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (recording_id, user_id, type),
  UNIQUE (user_id, client_request_id)
);

ALTER TABLE recordings
  ADD CONSTRAINT fk_recordings_audio_asset
  FOREIGN KEY (audio_asset_id) REFERENCES audio_assets(id) ON DELETE SET NULL;

ALTER TABLE recordings
  ADD CONSTRAINT fk_recordings_upload_session
  FOREIGN KEY (upload_session_id) REFERENCES upload_sessions(id) ON DELETE SET NULL;

CREATE INDEX idx_reading_cards_work_id ON reading_cards(work_id);
CREATE INDEX idx_reading_cards_level ON reading_cards(level);
CREATE INDEX idx_reading_cards_today ON reading_cards(is_today) WHERE is_today = TRUE;
CREATE INDEX idx_reading_cards_han ON reading_cards(is_han_recommendation) WHERE is_han_recommendation = TRUE;
CREATE INDEX idx_demonstration_audios_card_id ON demonstration_audios(card_id);
CREATE INDEX idx_vocabulary_items_card_id ON vocabulary_items(card_id);
CREATE INDEX idx_collection_cards_card_id ON collection_cards(card_id);
CREATE INDEX idx_user_card_progress_user_id ON user_card_progress(user_id);
CREATE INDEX idx_user_card_bookmarks_user_id ON user_card_bookmarks(user_id);
CREATE INDEX idx_recordings_card_id ON recordings(card_id);
CREATE INDEX idx_recordings_reader_id ON recordings(reader_id);
CREATE INDEX idx_recordings_published_at ON recordings(published_at DESC);
CREATE INDEX idx_audio_assets_owner_id ON audio_assets(owner_id);
CREATE INDEX idx_recording_drafts_reader_id ON recording_drafts(reader_id);
CREATE INDEX idx_upload_sessions_reader_id ON upload_sessions(reader_id);
CREATE INDEX idx_reactions_recording_id ON reactions(recording_id);

COMMIT;
