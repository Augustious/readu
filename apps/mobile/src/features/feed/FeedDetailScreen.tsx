import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useState } from 'react';

import { usePlaybackController } from '../../shared/audio/usePlaybackController';
import { ApiRequestError } from '../../shared/api';
import {
  useDeleteRecording,
  useFeedDetail,
  useLikeRecording,
  useUnlikeRecording,
} from '../../shared/queries';
import { useCurrentUser } from '../../shared/session';
import { colors, spacing } from '../../shared/theme';
import type { FeedItem } from '../../shared/types';

type FeedDetailScreenProps = {
  item: FeedItem;
  onBack: () => void;
  onStartReading: (cardId: string) => void;
};

export function FeedDetailScreen({
  item,
  onBack,
  onStartReading,
}: FeedDetailScreenProps) {
  const { currentUser } = useCurrentUser();
  const likeRecording = useLikeRecording();
  const unlikeRecording = useUnlikeRecording();
  const deleteRecording = useDeleteRecording();
  const [likeError, setLikeError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletedLocally, setIsDeletedLocally] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const [optimisticLikeCount, setOptimisticLikeCount] = useState<number | null>(
    null,
  );
  const {
    data: feedDetail,
    error,
    isLoading,
    refetch,
  } = useFeedDetail(item.id);

  const detailItem = feedDetail ?? item;
  const otherReadings = feedDetail?.otherReadings ?? [];
  const isLiking = likeRecording.isPending;
  const playback = usePlaybackController(detailItem.audioUrl);
  const canPlay = Boolean(detailItem.audioUrl);
  const isOwner = detailItem.reader.id === currentUser.id;
  const likeCount = optimisticLikeCount ?? detailItem.likes;
  const isDeletedError =
    error instanceof ApiRequestError &&
    (error.status === 404 || error.code === 'NOT_FOUND');

  const handleToggleLike = async () => {
    if (isLiking || unlikeRecording.isPending) {
      return;
    }

    const wasLiked = hasLiked;
    const previousLikeCount = likeCount;
    const nextLikeCount = wasLiked
      ? Math.max(previousLikeCount - 1, 0)
      : previousLikeCount + 1;

    setLikeError(null);
    setHasLiked(!wasLiked);
    setOptimisticLikeCount(nextLikeCount);

    try {
      const result = wasLiked
        ? await unlikeRecording.mutateAsync({
            recordingId: detailItem.id,
            userId: currentUser.id,
          })
        : await likeRecording.mutateAsync({
            recordingId: detailItem.id,
            userId: currentUser.id,
          });
      setOptimisticLikeCount(result.likeCount);
    } catch (requestError: unknown) {
      setHasLiked(wasLiked);
      setOptimisticLikeCount(previousLikeCount);
      setLikeError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to like recording.',
      );
    }
  };

  const handleDelete = async () => {
    setDeleteError(null);

    try {
      await deleteRecording.mutateAsync({
        recordingId: detailItem.id,
        userId: currentUser.id,
      });
      setIsDeletedLocally(true);
    } catch (requestError: unknown) {
      setDeleteError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to delete recording.',
      );
    }
  };

  if (isDeletedError || isDeletedLocally) {
    return (
      <View style={styles.screenStack}>
        <DeletedRecordingCard
          onStartReading={() => onStartReading(detailItem.cardId)}
          onBack={onBack}
          title={
            isDeletedLocally
              ? 'Audio deleted'
              : 'This audio has been deleted'
          }
          body={
            isDeletedLocally
              ? 'This reading is no longer visible in Feed.'
              : 'The reader removed this recording. Please go back to Feed when you are ready.'
          }
        />
      </View>
    );
  }

  return (
    <View style={styles.screenStack}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>Back to Feed</Text>
      </Pressable>

      <View style={styles.readerCard}>
        <Text style={styles.eyebrow}>Reading detail</Text>
        {isLoading ? (
          <Text style={styles.detailText}>Loading detail from the API.</Text>
        ) : null}
        {error ? (
          <View style={styles.errorPanel}>
            <Text style={styles.feedActionText}>
              {error instanceof Error
                ? error.message
                : 'Unable to load recording detail.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void refetch()}
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}
        <View style={styles.detailTopRow}>
          <View style={styles.detailCopy}>
            <Text style={styles.readerLine}>
              {detailItem.reader.name} @{detailItem.reader.handle}
            </Text>
            <Text style={styles.cardTitle}>{detailItem.title}</Text>
          </View>
        </View>
        <Text style={styles.detailText}>{detailItem.fullText}</Text>
        <Text style={styles.feedActionText}>{detailItem.excerpt}</Text>
        <View style={styles.detailMetaRow}>
          <Text style={styles.feedActionText}>{detailItem.level}</Text>
          <Text style={styles.feedActionText}>{detailItem.duration}</Text>
          <Text
            style={[
              styles.feedActionText,
              hasLiked ? styles.likedMetaText : null,
            ]}
          >
            {likeCount} likes
          </Text>
        </View>
        <View style={styles.detailActionRow}>
          <Pressable
            accessibilityLabel={canPlay ? 'Play recording' : 'No audio available'}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canPlay }}
            disabled={!canPlay}
            onPress={() => void playback.play()}
            style={[
              styles.actionButton,
              !canPlay ? styles.actionButtonDisabled : null,
            ]}
          >
            <Text style={[styles.actionIcon, !canPlay ? styles.actionTextDisabled : null]}>
              {playback.isPlaying ? '▮▮' : '▶'}
            </Text>
            <Text style={[styles.actionText, !canPlay ? styles.actionTextDisabled : null]}>
              {!canPlay
                ? 'No audio'
                : playback.isBuffering
                  ? 'Loading'
                  : playback.isPlaying
                    ? 'Pause'
                    : 'Play'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityLabel={hasLiked ? 'Unlike recording' : 'Like recording'}
            accessibilityRole="button"
            accessibilityState={{ selected: hasLiked }}
            disabled={isLiking || unlikeRecording.isPending}
            onPress={handleToggleLike}
            style={[
              styles.actionButton,
              hasLiked ? styles.likeButtonActive : null,
              isLiking || unlikeRecording.isPending ? styles.buttonDisabled : null,
            ]}
          >
            <Text
              style={[
                styles.actionIcon,
                hasLiked ? styles.likeActionTextActive : null,
              ]}
            >
              {hasLiked ? '♥' : '♡'}
            </Text>
            <Text
              style={[
                styles.actionText,
                hasLiked ? styles.likeActionTextActive : null,
              ]}
            >
              {isLiking || unlikeRecording.isPending
                ? hasLiked
                  ? 'Unliking'
                  : 'Liking'
                : hasLiked
                  ? 'Liked'
                  : 'Like'}
            </Text>
          </Pressable>
          {isOwner ? (
            <Pressable
              accessibilityRole="button"
              disabled={deleteRecording.isPending}
              onPress={handleDelete}
              style={[
                styles.deleteTextButton,
                deleteRecording.isPending ? styles.buttonDisabled : null,
              ]}
            >
              <Text style={styles.deleteTextButtonText}>
                {deleteRecording.isPending ? 'Deleting...' : 'Delete'}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() => onStartReading(detailItem.cardId)}
              style={styles.tryTextButton}
            >
              <Text style={styles.tryTextButtonText}>Try it!</Text>
            </Pressable>
          )}
        </View>
        {likeError ? <Text style={styles.errorText}>{likeError}</Text> : null}
        {deleteError ? <Text style={styles.errorText}>{deleteError}</Text> : null}
        {playback.isPlaying ? (
          <View>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: playback.progressPercent }]}
              />
            </View>
            <Text style={styles.progressLabel}>{playback.progressLabel}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.hanCard}>
        <Text style={styles.sectionTitle}>More from {detailItem.reader.name}</Text>
        {otherReadings.length > 0 ? (
          otherReadings.map((reading) => (
            <MoreReadingCard key={reading.id} reading={reading} />
          ))
        ) : (
          <View style={styles.otherReadingRow}>
            <Text style={styles.cardMeta}>
              No other readings from this reader yet.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

function MoreReadingCard({ reading }: { reading: FeedItem }) {
  const playback = usePlaybackController(reading.audioUrl);
  const canPlay = Boolean(reading.audioUrl);

  return (
    <View style={styles.moreFeedCard}>
      <View style={styles.detailTopRow}>
        <View style={styles.detailCopy}>
          <Text style={styles.readerLine}>
            {reading.reader.name} @{reading.reader.handle}
          </Text>
          <Text style={styles.moreTitle}>{reading.title}</Text>
        </View>
      </View>
      <Text style={styles.moreChineseText}>{reading.fullText}</Text>
      <Text style={styles.feedActionText}>{reading.excerpt}</Text>
      <View style={styles.detailMetaRow}>
        <Text style={styles.feedActionText}>{reading.level}</Text>
        <Text style={styles.feedActionText}>{reading.duration}</Text>
        <Text style={styles.feedActionText}>{reading.likes} likes</Text>
      </View>
      <View style={styles.detailActionRow}>
        <Pressable
          accessibilityLabel={canPlay ? 'Play recording' : 'No audio available'}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canPlay }}
          disabled={!canPlay}
          onPress={() => void playback.play()}
          style={[
            styles.actionButton,
            !canPlay ? styles.actionButtonDisabled : null,
          ]}
        >
          <Text style={[styles.actionIcon, !canPlay ? styles.actionTextDisabled : null]}>
            {playback.isPlaying ? '▮▮' : '▶'}
          </Text>
          <Text style={[styles.actionText, !canPlay ? styles.actionTextDisabled : null]}>
            {!canPlay
              ? 'No audio'
              : playback.isBuffering
                ? 'Loading'
                : playback.isPlaying
                  ? 'Pause'
                  : 'Play'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function DeletedRecordingCard({
  title,
  body,
  onStartReading,
  onBack,
}: {
  title: string;
  body: string;
  onStartReading: () => void;
  onBack: () => void;
}) {
  return (
    <View style={styles.readerCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.feedActionText}>{body}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onStartReading}
        style={styles.readButton}
      >
        <Text style={styles.readButtonText}>Try it!</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onBack}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>Back to Feed</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screenStack: {
    gap: spacing.md,
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  backButtonText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '800',
  },
  readerCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
    shadowColor: colors.peach,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  cardTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  detailTopRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  detailCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  readerLine: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  detailText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 34,
  },
  detailMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  detailActionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  listenPanel: {
    alignItems: 'flex-start',
    backgroundColor: colors.accentSoft,
    borderRadius: 18,
    gap: spacing.sm,
    padding: spacing.md,
  },
  socialPanel: {
    alignItems: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    gap: spacing.sm,
    padding: spacing.md,
  },
  practicePanel: {
    alignItems: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: 18,
    gap: spacing.sm,
    padding: spacing.md,
  },
  managePanel: {
    alignItems: 'flex-start',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  actionSectionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  feedActionText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  likedMetaText: {
    color: colors.primary,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  errorText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: spacing.md,
  },
  actionButtonDisabled: {
    opacity: 0.55,
  },
  likeButtonActive: {
    backgroundColor: colors.primarySoft,
  },
  actionIcon: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 18,
  },
  actionText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  actionTextDisabled: {
    color: colors.textMuted,
  },
  likeActionTextActive: {
    color: colors.primary,
  },
  tryTextButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: spacing.md,
  },
  tryTextButtonText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '900',
  },
  deleteTextButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: spacing.md,
  },
  deleteTextButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  progressTrack: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.accent,
    height: '100%',
  },
  progressLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    paddingTop: spacing.xs,
  },
  readButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  readButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '800',
  },
  primaryActionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  deleteButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
  },
  deleteButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  errorPanel: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    gap: spacing.sm,
    padding: spacing.md,
  },
  hanCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  otherReadingRow: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    gap: spacing.xs,
    padding: spacing.md,
  },
  hanTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  moreFeedCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  moreTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 22,
  },
  moreChineseText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 32,
  },
  cardMeta: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
