import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiDelete, apiGet, apiPost } from './api';
import type {
  BookmarkResult,
  CollectionDetail,
  ContentCollection,
  DeleteRecordingResult,
  FeedItem,
  HanRecommendation,
  Level,
  LikeRecordingResult,
  ReadingCard,
  ReadingHistoryItem,
  RecordingFile,
  RecordingUploadSession,
  ReadingProgressResult,
  SlimReadingCard,
} from './types';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30 * 1000,
    },
  },
});

export const queryKeys = {
  bookmarks: ['bookmarks'] as const,
  collections: ['collections'] as const,
  collectionCards: (id: string) => ['collections', id, 'cards'] as const,
  collectionDetail: (id: string) => ['collections', id] as const,
  feed: ['feed'] as const,
  feedDetail: (id: string) => ['feed', id] as const,
  hanRecommendation: ['han-recommendation'] as const,
  readingCard: (id: string) => ['reading-card', id] as const,
  readingCardsByLevel: (level: Level) => ['reading-cards', { level }] as const,
  readingHistory: ['reading-history'] as const,
  randomReadingCard: ['reading-cards', 'random'] as const,
  todayCard: ['reading-cards', 'today'] as const,
};

export function useTodayCard() {
  return useQuery({
    queryFn: () => apiGet<ReadingCard>('/reading-cards/today'),
    queryKey: queryKeys.todayCard,
  });
}

export function useHanRecommendation() {
  return useQuery({
    queryFn: () => apiGet<HanRecommendation>('/han-recommendation'),
    queryKey: queryKeys.hanRecommendation,
  });
}

export function useCollections() {
  return useQuery({
    queryFn: () => apiGet<ContentCollection[]>('/collections'),
    queryKey: queryKeys.collections,
  });
}

export function useCollectionCards(id: string | null) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => apiGet<ReadingCard[]>(`/collections/${id}/cards`),
    queryKey: queryKeys.collectionCards(id ?? 'none'),
  });
}

export function useReadingCard(id: string | null) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => apiGet<ReadingCard>(`/reading-cards/${id}`),
    queryKey: queryKeys.readingCard(id ?? 'none'),
  });
}

export function useRandomReadingCard() {
  return useMutation({
    mutationFn: (excludeCardId?: string) => {
      const query = excludeCardId
        ? `?exclude=${encodeURIComponent(excludeCardId)}`
        : '';
      return apiGet<ReadingCard>(`/reading-cards/random${query}`);
    },
  });
}

export function useReadingCardsByLevel(level: Level) {
  return useQuery({
    queryFn: () =>
      apiGet<ReadingCard[]>(`/reading-cards?level=${encodeURIComponent(level)}`),
    queryKey: queryKeys.readingCardsByLevel(level),
  });
}

export function useFeed() {
  return useQuery({
    queryFn: () => apiGet<FeedItem[]>('/feed'),
    queryKey: queryKeys.feed,
    refetchOnMount: 'always',
  });
}

export function useFeedDetail(id: string) {
  return useQuery({
    queryFn: () => apiGet<FeedItem>(`/feed/${id}`),
    queryKey: queryKeys.feedDetail(id),
  });
}

export function usePublishRecording() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      readingCard,
      userId,
    }: {
      file: RecordingFile;
      readingCard: ReadingCard;
      userId: string;
    }) => {
      const requestSuffix = `${Date.now()}-${Math.round(Math.random() * 10000)}`;
      const uploadSession = await apiPost<
        RecordingUploadSession,
        {
          cardId: string;
          clientRequestId: string;
          durationSeconds: number;
          fileName: string;
          mimeType: string;
          sizeBytes: number;
        }
      >('/recording-upload-sessions', {
        cardId: readingCard.id,
        clientRequestId: `mobile-upload-${requestSuffix}`,
        durationSeconds: file.durationSeconds,
        fileName: file.fileName,
        mimeType: file.mimeType,
        sizeBytes: file.sizeBytes,
      }, {
        headers: { 'x-readu-user-id': userId },
      });

      await uploadRecordingFile(file, uploadSession.uploadUrl);

      await apiPost<RecordingUploadSession, Record<string, never>>(
        `/recording-upload-sessions/${uploadSession.id}/complete`,
        {},
        {
          headers: { 'x-readu-user-id': userId },
        },
      );

      return apiPost<
        FeedItem,
        {
          clientRequestId: string;
          excerpt: string;
          uploadSessionId: string;
        }
      >('/recordings/publish', {
        clientRequestId: `mobile-publish-${requestSuffix}`,
        excerpt: `A fresh reading of ${readingCard.title}.`,
        uploadSessionId: uploadSession.id,
      }, {
        headers: { 'x-readu-user-id': userId },
      });
    },
    onSuccess: async (recording) => {
      client.setQueryData<FeedItem[]>(queryKeys.feed, (items) =>
        items ? [recording, ...items.filter((item) => item.id !== recording.id)] : [recording],
      );
      client.setQueryData(queryKeys.feedDetail(recording.id), recording);
      await client.invalidateQueries({ queryKey: queryKeys.feed });
    },
  });
}

async function uploadRecordingFile(file: RecordingFile, uploadUrl: string) {
  if (!uploadUrl.startsWith('http')) {
    return;
  }

  const localFileResponse = await fetch(file.uri);
  const response = await fetch(uploadUrl, {
    body: await localFileResponse.blob(),
    headers: {
      'Content-Type': file.mimeType,
    },
    method: 'PUT',
  });

  if (!response.ok) {
    throw new Error('Unable to upload recording audio.');
  }
}

export function useLikeRecording() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({
      recordingId,
      userId,
    }: {
      recordingId: string;
      userId: string;
    }) =>
      apiPost<
        LikeRecordingResult,
        { clientRequestId: string }
      >(`/recordings/${recordingId}/like`, {
        clientRequestId: `mobile-like-${recordingId}-${Date.now()}`,
      }, {
        headers: { 'x-readu-user-id': userId },
      }),
    onSuccess: async (result) => {
      client.setQueryData<FeedItem[]>(queryKeys.feed, (items) =>
        items?.map((item) =>
          item.id === result.recordingId
            ? { ...item, likes: result.likeCount }
            : item,
        ),
      );
      client.setQueryData<FeedItem>(
        queryKeys.feedDetail(result.recordingId),
        (item) => (item ? { ...item, likes: result.likeCount } : item),
      );
      await client.invalidateQueries({ queryKey: queryKeys.feed });
      await client.invalidateQueries({
        queryKey: queryKeys.feedDetail(result.recordingId),
      });
    },
  });
}

export function useUnlikeRecording() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({
      recordingId,
      userId,
    }: {
      recordingId: string;
      userId: string;
    }) =>
      apiDelete<LikeRecordingResult>(`/recordings/${recordingId}/like`, {
        headers: { 'x-readu-user-id': userId },
      }),
    onSuccess: async (result) => {
      client.setQueryData<FeedItem[]>(queryKeys.feed, (items) =>
        items?.map((item) =>
          item.id === result.recordingId
            ? { ...item, likes: result.likeCount }
            : item,
        ),
      );
      client.setQueryData<FeedItem>(
        queryKeys.feedDetail(result.recordingId),
        (item) => (item ? { ...item, likes: result.likeCount } : item),
      );
      await client.invalidateQueries({ queryKey: queryKeys.feed });
      await client.invalidateQueries({
        queryKey: queryKeys.feedDetail(result.recordingId),
      });
    },
  });
}

export function useDeleteRecording() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({
      recordingId,
      userId,
    }: {
      recordingId: string;
      userId: string;
    }) =>
      apiDelete<DeleteRecordingResult>(`/recordings/${recordingId}`, {
        headers: { 'x-readu-user-id': userId },
      }),
    onSuccess: async (result) => {
      client.setQueryData<FeedItem[]>(queryKeys.feed, (items) =>
        items?.filter((item) => item.id !== result.recordingId),
      );
      client.removeQueries({ queryKey: queryKeys.feedDetail(result.recordingId) });
      await client.invalidateQueries({ queryKey: queryKeys.feed });
    },
  });
}

export function useUpdateReadingProgress() {
  return useMutation({
    mutationFn: ({
      cardId,
      status,
      userId,
    }: {
      cardId: string;
      status: 'started' | 'completed';
      userId: string;
    }) =>
      apiPost<
        ReadingProgressResult,
        { status: 'started' | 'completed' }
      >(`/reading-cards/${cardId}/progress`, { status }, {
        headers: { 'x-readu-user-id': userId },
      }),
  });
}

export function useToggleBookmark() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ cardId, userId }: { cardId: string; userId: string }) =>
      apiPost<BookmarkResult, Record<string, never>>(
        `/reading-cards/${cardId}/bookmark`,
        {},
        {
          headers: { 'x-readu-user-id': userId },
        },
      ),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: queryKeys.bookmarks });
    },
  });
}

export function useBookmarks(userId: string) {
  return useQuery({
    queryFn: () =>
      apiGet<SlimReadingCard[]>('/bookmarks', {
        headers: { 'x-readu-user-id': userId },
      }),
    queryKey: [...queryKeys.bookmarks, userId],
  });
}

export function useReadingHistory(userId: string) {
  return useQuery({
    queryFn: () =>
      apiGet<ReadingHistoryItem[]>('/reading-history', {
        headers: { 'x-readu-user-id': userId },
      }),
    queryKey: [...queryKeys.readingHistory, userId],
  });
}

export function useCollectionDetail(id: string | null) {
  return useQuery({
    enabled: Boolean(id),
    queryFn: () => apiGet<CollectionDetail>(`/collections/${id}`),
    queryKey: queryKeys.collectionDetail(id ?? 'none'),
  });
}
