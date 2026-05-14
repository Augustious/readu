import { useMemo } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { useBookmarks, useToggleBookmark } from '../../shared/queries';
import { useCurrentUser } from '../../shared/session';
import { colors, spacing } from '../../shared/theme';
import type {
  FeedItem,
  ReadingCard,
  ReadingMode,
  RecordingState,
} from '../../shared/types';
import { RecorderScreen } from '../recorder/RecorderScreen';

type ReaderScreenProps = {
  isLoading: boolean;
  isChangingCard: boolean;
  loadError: string | null;
  modeDescription: string;
  readingCard: ReadingCard | null;
  onRequestRandomCard: () => void;
  onRetry: () => void;
  readingMode: ReadingMode;
  onModeChange: (mode: ReadingMode) => void;
  recordingState: RecordingState;
  onRecordingStateChange: (state: RecordingState) => void;
  onPublishSuccess: (item: FeedItem) => void;
};

export function ReaderScreen({
  isLoading,
  isChangingCard,
  loadError,
  modeDescription,
  readingCard,
  onRequestRandomCard,
  onRetry,
  readingMode,
  onModeChange,
  recordingState,
  onRecordingStateChange,
  onPublishSuccess,
}: ReaderScreenProps) {
  const { currentUser } = useCurrentUser();
  const bookmarkMutation = useToggleBookmark();
  const bookmarks = useBookmarks(currentUser.id);
  const bookmarkResult = bookmarkMutation.data;
  const mutationBookmarkState = getMutationBookmarkState(
    bookmarkResult,
    readingCard?.id,
  );
  const isBookmarked =
    mutationBookmarkState ??
    bookmarks.data?.some((card) => card.id === readingCard?.id) ??
    false;
  const swipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          gesture.dx > 40 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onPanResponderRelease: (_event, gesture) => {
          if (gesture.dx > 72) {
            onRequestRandomCard();
          }
        },
      }),
    [onRequestRandomCard],
  );

  if (isLoading) {
    return (
      <StateCard
        title="Loading reader"
        body="Fetching the reading card from the API."
      />
    );
  }

  if (loadError) {
    return (
      <StateCard
        title="Unable to load reader"
        body={loadError}
        actionLabel="Try again"
        onAction={onRetry}
      />
    );
  }

  if (!readingCard) {
    return (
      <StateCard
        title="No card selected"
        body="The API did not return a reading card."
      />
    );
  }

  return (
    <View style={styles.screenStack} {...swipeResponder.panHandlers}>
      <View style={styles.readerCard}>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>Card</Text>
            <Text style={styles.cardTitle}>{readingCard.title}</Text>
            <Text style={styles.metaText}>
              {readingCard.author} · {readingCard.genre}
              {readingCard.period ? ` · ${readingCard.period}` : ''}
            </Text>
          </View>
          <Pressable
            accessibilityLabel={isBookmarked ? 'Remove from favorites' : 'Add to favorites'}
            accessibilityRole="button"
            accessibilityState={{ selected: isBookmarked }}
            disabled={bookmarkMutation.isPending}
            onPress={() =>
              bookmarkMutation.mutate({
                cardId: readingCard.id,
                userId: currentUser.id,
              })
            }
            style={[
              styles.saveButton,
              isBookmarked ? styles.saveButtonActive : null,
            ]}
          >
            <FavoriteStar isActive={isBookmarked} isPending={bookmarkMutation.isPending} />
          </Pressable>
        </View>
        {isChangingCard ? (
          <Text style={styles.bodyText}>Finding another card...</Text>
        ) : null}
        <View style={styles.metaRow}>
          <Text style={styles.metaPill}>{readingCard.level}</Text>
          <Text style={styles.metaPill}>{readingCard.genre}</Text>
          <Text style={styles.metaPill}>{readingCard.characterCount} chars</Text>
        </View>
        <Text style={styles.poemText}>{readingCard.original}</Text>

        <View style={styles.modeRow}>
          {[
            { key: 'challenge', label: 'Challenge' },
            { key: 'assist', label: 'Pinyin' },
            { key: 'understand', label: 'Translate' },
          ].map((mode) => (
            <Pressable
              accessibilityRole="button"
              key={mode.key}
              onPress={() => onModeChange(mode.key as ReadingMode)}
              style={[
                styles.modeButton,
                readingMode === mode.key ? styles.modeButtonActive : null,
              ]}
            >
              <Text
                style={[
                  styles.modeLabel,
                  readingMode === mode.key ? styles.modeLabelActive : null,
                ]}
              >
                {mode.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.helperPanel}>
          <Text style={styles.helperTitle}>Reading support</Text>
          <Text style={styles.bodyText}>{modeDescription}</Text>
        </View>

        <View style={styles.vocabWrap}>
          {readingCard.vocabulary.map((item) => (
            <Text key={item.term} style={styles.vocabPill}>
              {item.term} {item.definition}
            </Text>
          ))}
        </View>

        {bookmarkMutation.data ? (
          <Text style={styles.bodyText}>
            {bookmarkMutation.data.bookmarked
              ? 'Saved to your reading list.'
              : 'Removed from your reading list.'}
          </Text>
        ) : null}
      </View>
      <RecorderScreen
        readingCard={readingCard}
        recordingState={recordingState}
        onRecordingStateChange={onRecordingStateChange}
        onPublishSuccess={onPublishSuccess}
      />
    </View>
  );
}

function getMutationBookmarkState(
  bookmarkResult: { bookmarked: boolean; cardId: string } | undefined,
  cardId: string | undefined,
) {
  if (!bookmarkResult || bookmarkResult.cardId !== cardId) {
    return undefined;
  }

  return bookmarkResult.bookmarked;
}

function FavoriteStar({
  isActive,
  isPending,
}: {
  isActive: boolean;
  isPending: boolean;
}) {
  if (isPending) {
    return <Text style={styles.saveButtonPending}>·</Text>;
  }

  return (
    <Text style={[styles.saveButtonText, isActive ? styles.saveButtonTextActive : null]}>
      {isActive ? '★' : '☆'}
    </Text>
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
    <View style={styles.readerCard}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.bodyText}>{body}</Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screenStack: {
    gap: spacing.md,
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
    fontSize: 26,
    fontWeight: '800',
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  metaText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    shadowColor: colors.peach,
    shadowOffset: { height: 4, width: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    width: 44,
  },
  saveButtonActive: {
    backgroundColor: colors.sunshine,
    borderColor: colors.sunshine,
  },
  saveButtonText: {
    color: colors.textMuted,
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 24,
    marginTop: -1,
  },
  saveButtonTextActive: {
    color: colors.text,
  },
  saveButtonPending: {
    color: colors.textMuted,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 24,
  },
  markerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  markerPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  levelMarker: {
    backgroundColor: colors.primarySoft,
    color: colors.primary,
  },
  progressMarker: {
    backgroundColor: colors.accentSoft,
    color: colors.accent,
  },
  savedMarker: {
    backgroundColor: colors.sunshine,
  },
  poemText: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 44,
  },
  modeRow: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    flexDirection: 'row',
    padding: spacing.xs,
  },
  modeButton: {
    alignItems: 'center',
    borderRadius: 14,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
  modeButtonActive: {
    backgroundColor: colors.surface,
  },
  modeLabel: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  modeLabelActive: {
    color: colors.primary,
  },
  helperPanel: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 20,
    gap: spacing.sm,
    padding: spacing.md,
  },
  helperTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  bodyText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  vocabWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  vocabPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
});
