export type AppTab = 'home' | 'card' | 'feed' | 'profile';

export type ReadingMode = 'challenge' | 'assist' | 'understand';

export type RecordingState = 'idle' | 'recording' | 'review';

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export type CommerceExtension = {
  enabled: boolean;
  futureEntry: 'recording-support-sheet';
};

export type ReadingCard = {
  id: string;
  title: string;
  author: string;
  genre: string;
  period: string | null;
  level: Level;
  original: string;
  pinyin: string | null;
  translation: string | null;
  context: string;
  characterCount: number;
  vocabulary: VocabularyItem[];
};

export type VocabularyItem = {
  term: string;
  pinyin: string | null;
  definition: string;
  example: string | null;
};

export type HanRecommendation = ReadingCard;

export type ContentCollection = {
  id: string;
  title: string;
  description: string;
  theme: string;
  cardCount: number;
};

export type ReadingProgressResult = {
  cardId: string;
  status: 'started' | 'completed';
  userId: string;
};

export type BookmarkResult = {
  bookmarked: boolean;
  cardId: string;
};

export type Reader = {
  id: string;
  name: string;
  handle: string;
  languageLevel?: Level;
};

export type UserProfile = Reader;

export type FeedItem = {
  id: string;
  cardId: string;
  title: string;
  excerpt: string;
  fullText: string;
  reader: Reader;
  likes: number;
  duration: string;
  level: Level;
  characterCount: number;
  audioUrl: string | null;
  publishedAt: string;
  otherReadings?: FeedItem[];
};

export type RecordingUploadSession = {
  id: string;
  draftId: string;
  audioAssetId: string;
  uploadUrl: string;
  expiresAt: string;
  status: string;
};

export type LikeRecordingResult = {
  recordingId: string;
  liked: boolean;
  likeCount: number;
};

export type DeleteRecordingResult = {
  recordingId: string;
  deleted: boolean;
};

export type RecordingFile = {
  uri: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
};

export type SlimReadingCard = {
  id: string;
  title: string;
  author: string;
  genre: string;
  level: Level;
  characterCount: number;
};

export type ReadingHistoryItem = {
  card: SlimReadingCard;
  status: 'started' | 'completed';
  lastReadAt: string;
};

export type CollectionDetail = {
  id: string;
  title: string;
  description: string;
  theme: string;
  cards: SlimReadingCard[];
};
