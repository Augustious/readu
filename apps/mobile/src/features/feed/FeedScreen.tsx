import { useState } from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { usePlaybackController } from '../../shared/audio/usePlaybackController';
import {
  useFeed,
  useLikeRecording,
  useUnlikeRecording,
} from '../../shared/queries';
import { useCurrentUser } from '../../shared/session';
import { colors, spacing } from '../../shared/theme';
import type { FeedItem } from '../../shared/types';

type FeedScreenProps = {
  onSelectFeedItem: (item: FeedItem) => void;
};

export function FeedScreen({ onSelectFeedItem }: FeedScreenProps) {
  const { data, error, isLoading, refetch } = useFeed();
  const { currentUser } = useCurrentUser();
  const likeRecording = useLikeRecording();
  const unlikeRecording = useUnlikeRecording();
  const [likeError, setLikeError] = useState<string | null>(null);
  const [pendingLikeId, setPendingLikeId] = useState<string | null>(null);
  const [likedRecordingIds, setLikedRecordingIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [optimisticLikeCounts, setOptimisticLikeCounts] = useState<
    Record<string, number>
  >({});

  const handleToggleLike = async (
    event: GestureResponderEvent,
    item: FeedItem,
  ) => {
    event.stopPropagation();

    if (pendingLikeId) {
      return;
    }

    const wasLiked = likedRecordingIds.has(item.id);
    const previousLikeCount = optimisticLikeCounts[item.id] ?? item.likes;
    const nextLikeCount = wasLiked
      ? Math.max(previousLikeCount - 1, 0)
      : previousLikeCount + 1;

    setPendingLikeId(item.id);
    setLikeError(null);
    setLikedRecordingIds((currentIds) => {
      const nextIds = new Set(currentIds);
      if (wasLiked) {
        nextIds.delete(item.id);
      } else {
        nextIds.add(item.id);
      }
      return nextIds;
    });
    setOptimisticLikeCounts((currentCounts) => ({
      ...currentCounts,
      [item.id]: nextLikeCount,
    }));

    try {
      const result = wasLiked
        ? await unlikeRecording.mutateAsync({
            recordingId: item.id,
            userId: currentUser.id,
          })
        : await likeRecording.mutateAsync({
            recordingId: item.id,
            userId: currentUser.id,
          });
      setOptimisticLikeCounts((currentCounts) => ({
        ...currentCounts,
        [item.id]: result.likeCount,
      }));
    } catch (requestError: unknown) {
      setLikedRecordingIds((currentIds) => {
        const nextIds = new Set(currentIds);
        if (wasLiked) {
          nextIds.add(item.id);
        } else {
          nextIds.delete(item.id);
        }
        return nextIds;
      });
      setOptimisticLikeCounts((currentCounts) => ({
        ...currentCounts,
        [item.id]: previousLikeCount,
      }));
      setLikeError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to like recording.',
      );
    } finally {
      setPendingLikeId(null);
    }
  };

  if (isLoading) {
    return (
      <StateCard
        title="Loading Feed"
        body="Fetching readings from the API."
      />
    );
  }

  if (error) {
    return (
      <StateCard
        title="Unable to load Feed"
        body={error instanceof Error ? error.message : 'Unable to load Feed.'}
        actionLabel="Try again"
        onAction={() => void refetch()}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <StateCard
        title="No readings yet"
        body="Seed recordings are missing. Please run the API database setup again."
      />
    );
  }

  return (
    <View style={styles.screenStack}>
      {likeError ? (
        <View style={styles.errorPanel}>
          <Text style={styles.feedActionText}>{likeError}</Text>
        </View>
      ) : null}
      {data.map((item) => {
        const isLiked = likedRecordingIds.has(item.id);
        const likeCount = optimisticLikeCounts[item.id] ?? item.likes;

        return (
          <Pressable
            accessibilityRole="button"
            key={item.id}
            onPress={() => onSelectFeedItem({ ...item, likes: likeCount })}
            style={styles.feedCard}
          >
            <View style={styles.feedTopRow}>
              <View style={styles.feedCopy}>
                <Text style={styles.readerLine}>
                  {item.reader.name} @{item.reader.handle}
                </Text>
                <Text style={styles.feedContentTitle}>{item.title}</Text>
              </View>
            </View>
            <Text style={styles.chineseText}>{item.fullText}</Text>
            <Text style={styles.feedExcerpt}>{item.excerpt}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>{item.level}</Text>
              <Text style={styles.metaText}>{item.duration}</Text>
              <Text style={[styles.metaText, isLiked ? styles.likedMetaText : null]}>
                {likeCount} likes
              </Text>
            </View>
            <View style={styles.actionRow}>
              <FeedPlayButton item={item} />
              <Pressable
                accessibilityLabel={isLiked ? 'Liked recording' : 'Like recording'}
                accessibilityRole="button"
                accessibilityState={{ selected: isLiked }}
                disabled={pendingLikeId === item.id}
                onPress={(event) => handleToggleLike(event, item)}
                style={[
                  styles.actionButton,
                  isLiked ? styles.likeButtonActive : null,
                  pendingLikeId === item.id ? styles.buttonDisabled : null,
                ]}
              >
                <Text
                  style={[
                    styles.actionIcon,
                    isLiked ? styles.likeActionTextActive : null,
                  ]}
                >
                  {isLiked ? '♥' : '♡'}
                </Text>
                <Text
                  style={[
                    styles.actionText,
                    isLiked ? styles.likeActionTextActive : null,
                  ]}
                >
                  {pendingLikeId === item.id
                    ? isLiked
                      ? 'Unliking'
                      : 'Liking'
                    : isLiked
                      ? 'Liked'
                      : 'Like'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function FeedPlayButton({ item }: { item: FeedItem }) {
  const playback = usePlaybackController(item.audioUrl);
  const canPlay = Boolean(item.audioUrl);

  const handlePlay = (event: GestureResponderEvent) => {
    event.stopPropagation();
    if (!canPlay) {
      return;
    }

    void playback.play();
  };

  return (
    <View style={styles.playbackWrap}>
      <Pressable
        accessibilityLabel={canPlay ? 'Play recording' : 'No audio available'}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canPlay }}
        disabled={!canPlay}
        onPress={handlePlay}
        style={[
          styles.actionButton,
          !canPlay ? styles.actionButtonDisabled : null,
        ]}
      >
        <Text style={[styles.actionIcon, !canPlay ? styles.actionTextDisabled : null]}>
          {playback.isPlaying ? '▮▮' : '▶'}
        </Text>
        <Text style={[styles.actionText, !canPlay ? styles.actionTextDisabled : null]}>
          {!canPlay ? 'No audio' : playback.isBuffering ? 'Loading' : playback.isPlaying ? 'Pause' : 'Play'}
        </Text>
      </Pressable>
      {playback.isPlaying ? (
        <View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: playback.progressPercent },
              ]}
            />
          </View>
          <Text style={styles.progressLabel}>{playback.progressLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}

function StateCard({
  title,
  body,
  actionLabel,
  onAction,
}: {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.feedCard}>
      <Text style={styles.feedContentTitle}>{title}</Text>
      <Text style={styles.feedExcerpt}>{body}</Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.stateActionButton}
        >
          <Text style={styles.stateActionText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screenStack: {
    gap: spacing.sm,
  },
  feedCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  feedTopRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  feedCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  readerLine: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  feedContentTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 22,
  },
  chineseText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 32,
  },
  feedExcerpt: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  actionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  feedActionText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  metaText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  likedMetaText: {
    color: colors.primary,
  },
  heatText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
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
  playbackWrap: {
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  progressTrack: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    height: 6,
    minWidth: 96,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.accent,
    height: '100%',
  },
  progressLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    paddingTop: spacing.xs,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  stateActionButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  stateActionText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '800',
  },
  errorPanel: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 16,
    padding: spacing.md,
  },
});
