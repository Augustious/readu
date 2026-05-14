BEGIN;

INSERT INTO literary_works (id, title, author, period, genre, source_note) VALUES
  ('work-moonlit-night', 'Moonlit Night', 'Li Bai', 'Tang dynasty', 'Poetry', 'Public domain classical poem'),
  ('work-peach-blossom', 'Peach Blossom Spring', 'Tao Yuanming', 'Eastern Jin', 'Fiction', 'Public domain classical prose'),
  ('work-water-melody', 'Tune: Prelude to Water Melody', 'Su Shi', 'Song dynasty', 'Poetry', 'Public domain ci poem'),
  ('work-peony-pavilion', 'The Peony Pavilion', 'Tang Xianzu', 'Ming dynasty', 'Drama', 'Public domain drama excerpt'),
  ('work-river-snow', 'River Snow', 'Liu Zongyuan', 'Tang dynasty', 'Poetry', 'Public domain classical poem');

INSERT INTO reading_cards (
  id,
  work_id,
  level,
  original_text,
  pinyin,
  translation,
  context,
  character_count,
  is_today,
  is_han_recommendation
) VALUES
  (
    'card-moonlit-night',
    'work-moonlit-night',
    'Beginner',
    '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
    'Chuang qian ming yue guang, yi shi di shang shuang. Ju tou wang ming yue, di tou si gu xiang.',
    'Before my bed, bright moonlight shines. I wonder if it is frost on the ground. I raise my head to gaze at the moon, then lower it and think of home.',
    'A short Tang poem about homesickness, often used as a first bridge into classical Chinese poetry.',
    24,
    TRUE,
    FALSE
  ),
  (
    'card-peach-blossom',
    'work-peach-blossom',
    'Intermediate',
    '忽逢桃花林，夹岸数百步，中无杂树，芳草鲜美，落英缤纷。',
    'Hu feng tao hua lin, jia an shu bai bu, zhong wu za shu, fang cao xian mei, luo ying bin fen.',
    'Suddenly he came upon a peach blossom grove, stretching for hundreds of steps along both banks, with fresh grass and falling petals everywhere.',
    'A peaceful hidden world that has become a classic image of escape and ideal community.',
    29,
    FALSE,
    TRUE
  ),
  (
    'card-water-melody',
    'work-water-melody',
    'Intermediate',
    '但愿人长久，千里共婵娟。',
    'Dan yuan ren chang jiu, qian li gong chan juan.',
    'May we all live long, and share the beauty of the moon though miles apart.',
    'A beloved line about reunion, distance, and shared moonlight.',
    12,
    FALSE,
    FALSE
  ),
  (
    'card-peony-pavilion',
    'work-peony-pavilion',
    'Advanced',
    '情不知所起，一往而深。',
    'Qing bu zhi suo qi, yi wang er shen.',
    'Love starts from nowhere known, yet grows deep and irreversible.',
    'A compact dramatic line from one of China’s most influential love stories.',
    10,
    FALSE,
    FALSE
  ),
  (
    'card-river-snow',
    'work-river-snow',
    'Beginner',
    '千山鸟飞绝，万径人踪灭。',
    'Qian shan niao fei jue, wan jing ren zong mie.',
    'Across a thousand mountains no bird flies; on ten thousand paths no human trace remains.',
    'A spare winter image that introduces classical landscape mood.',
    10,
    FALSE,
    FALSE
  );

INSERT INTO demonstration_audios (
  id,
  card_id,
  voice_label,
  audio_url,
  duration_seconds,
  status
) VALUES
  ('demo-audio-moonlit-night', 'card-moonlit-night', 'Standard Mandarin', NULL, NULL, 'pending'),
  ('demo-audio-peach-blossom', 'card-peach-blossom', 'Standard Mandarin', NULL, NULL, 'pending'),
  ('demo-audio-water-melody', 'card-water-melody', 'Standard Mandarin', NULL, NULL, 'pending'),
  ('demo-audio-peony-pavilion', 'card-peony-pavilion', 'Standard Mandarin', NULL, NULL, 'pending'),
  ('demo-audio-river-snow', 'card-river-snow', 'Standard Mandarin', NULL, NULL, 'pending');

INSERT INTO vocabulary_items (id, card_id, term, pinyin, definition, example) VALUES
  ('vocab-moon', 'card-moonlit-night', '明月', 'ming yue', 'bright moon', '举头望明月'),
  ('vocab-hometown', 'card-moonlit-night', '故乡', 'gu xiang', 'hometown', '低头思故乡'),
  ('vocab-raise-head', 'card-moonlit-night', '举头', 'ju tou', 'raise one’s head', '举头望明月'),
  ('vocab-peach', 'card-peach-blossom', '桃花林', 'tao hua lin', 'peach blossom grove', '忽逢桃花林'),
  ('vocab-petals', 'card-peach-blossom', '落英缤纷', 'luo ying bin fen', 'falling petals in profusion', '落英缤纷');

INSERT INTO users (id, display_name, handle, language_level) VALUES
  ('user-maya', 'Maya Chen', 'maya_reads', 'Intermediate'),
  ('user-alex', 'Alex Wu', 'alex_voice', 'Advanced'),
  ('user-sora', 'Sora Kim', 'sora_cn', 'Beginner');

INSERT INTO content_collections (id, title, description, theme, sort_order) VALUES
  ('collection-first-poems', 'First Classical Poems', 'Short, memorable poems for building confidence.', 'Beginner poetry', 1),
  ('collection-hidden-worlds', 'Hidden Worlds', 'Texts about imagined places, longing, and escape.', 'Fiction and drama', 2),
  ('collection-moon-distance', 'Moon and Distance', 'Readings about reunion, memory, and shared moonlight.', 'Homesickness', 3);

INSERT INTO collection_cards (collection_id, card_id, sort_order) VALUES
  ('collection-first-poems', 'card-moonlit-night', 1),
  ('collection-first-poems', 'card-river-snow', 2),
  ('collection-hidden-worlds', 'card-peach-blossom', 1),
  ('collection-hidden-worlds', 'card-peony-pavilion', 2),
  ('collection-moon-distance', 'card-moonlit-night', 1),
  ('collection-moon-distance', 'card-water-melody', 2);

INSERT INTO user_card_progress (id, user_id, card_id, status) VALUES
  ('progress-sora-moonlit', 'user-sora', 'card-moonlit-night', 'started');

INSERT INTO user_card_bookmarks (id, user_id, card_id) VALUES
  ('bookmark-sora-river', 'user-sora', 'card-river-snow');

INSERT INTO recordings (
  id,
  card_id,
  reader_id,
  excerpt,
  duration_seconds,
  audio_url,
  like_count,
  published_at
) VALUES
  (
    'rec-maya-moonlit',
    'card-moonlit-night',
    'user-maya',
    'Bright moonlight gathers by the bed, and a homesick traveler looks up.',
    42,
    NULL,
    128,
    NOW() - INTERVAL '1 hour'
  ),
  (
    'rec-alex-peach',
    'card-peach-blossom',
    'user-alex',
    'A fisherman follows falling petals and finds a quiet village beyond the stream.',
    38,
    NULL,
    86,
    NOW() - INTERVAL '2 hours'
  ),
  (
    'rec-maya-river',
    'card-river-snow',
    'user-maya',
    'A quiet winter landscape in only ten Chinese characters.',
    31,
    NULL,
    54,
    NOW() - INTERVAL '1 day'
  ),
  (
    'rec-maya-water',
    'card-water-melody',
    'user-maya',
    'A moonlit wish for reunion across distance.',
    35,
    NULL,
    61,
    NOW() - INTERVAL '2 days'
  ),
  (
    'rec-alex-peony',
    'card-peony-pavilion',
    'user-alex',
    'A compact line about love growing deep before anyone can explain it.',
    29,
    NULL,
    44,
    NOW() - INTERVAL '3 days'
  );

COMMIT;
