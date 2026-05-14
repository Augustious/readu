import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useRecordingController } from '../../shared/audio/useRecordingController';
import {
  usePublishRecording,
  useUpdateReadingProgress,
} from '../../shared/queries';
import { useCurrentUser } from '../../shared/session';
import { colors, spacing } from '../../shared/theme';
import type { FeedItem, ReadingCard, RecordingState } from '../../shared/types';

type RecorderScreenProps = {
  readingCard: ReadingCard | null;
  recordingState: RecordingState;
  onRecordingStateChange: (state: RecordingState) => void;
  onPublishSuccess: (item: FeedItem) => void;
};

export function RecorderScreen({
  readingCard,
  recordingState,
  onRecordingStateChange,
  onPublishSuccess,
}: RecorderScreenProps) {
  const [progressError, setProgressError] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const { currentUser } = useCurrentUser();
  const recorder = useRecordingController();
  const readingProgress = useUpdateReadingProgress();
  const publishRecording = usePublishRecording();
  const isReading = recorder.isRecording || recordingState === 'recording';
  const isFinishing = recorder.isStopping;
  const canReviewRecording = recorder.hasRecording && Boolean(recorder.file);
  const isPublishing = publishRecording.isPending;

  const handleStart = async () => {
    setProgressError(null);
    const didStart = await recorder.start();
    if (didStart) {
      onRecordingStateChange('recording');
      if (readingCard) {
        readingProgress.mutate({
          cardId: readingCard.id,
          status: 'started',
          userId: currentUser.id,
        });
      }
    }
  };

  const handleStop = async () => {
    const didStop = await recorder.stop();
    if (didStop) {
      onRecordingStateChange('review');
      if (readingCard) {
        readingProgress.mutate(
          {
            cardId: readingCard.id,
            status: 'completed',
            userId: currentUser.id,
          },
          {
            onError: (error) =>
              setProgressError(
                error instanceof Error
                  ? error.message
                  : 'Unable to save reading progress.',
              ),
          },
        );
      }
    }
  };

  const handleDelete = () => {
    recorder.reset();
    setProgressError(null);
    setPublishError(null);
    onRecordingStateChange('idle');
  };

  const handlePublish = async () => {
    if (!readingCard || !recorder.file || isPublishing) {
      return;
    }

    setPublishError(null);

    try {
      const recording = await publishRecording.mutateAsync({
        file: recorder.file,
        readingCard,
        userId: currentUser.id,
      });
      recorder.reset();
      onRecordingStateChange('idle');
      onPublishSuccess(recording);
    } catch (requestError: unknown) {
      setPublishError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to publish recording.',
      );
    }
  };

  return (
    <View style={styles.readerCard}>
      <Text style={styles.eyebrow}>Recording</Text>

      {recorder.error ? <Text style={styles.errorText}>{recorder.error}</Text> : null}
      {progressError ? <Text style={styles.errorText}>{progressError}</Text> : null}
      {publishError ? <Text style={styles.errorText}>{publishError}</Text> : null}

      <View style={styles.actionRow}>
        {isReading ? (
          <>
            <Pressable
              accessibilityRole="button"
              disabled={isFinishing}
              onPress={() => {
                void handleStop();
              }}
              style={[styles.primaryButton, isFinishing ? styles.buttonDisabled : null]}
            >
              <Text style={styles.primaryButtonText}>
                {isFinishing ? 'Finishing' : 'Finish'}
              </Text>
            </Pressable>
            <View style={styles.timerPill}>
              <Text style={styles.timerText}>{recorder.durationLabel}</Text>
            </View>
          </>
        ) : canReviewRecording ? (
          <>
            <Pressable
              accessibilityRole="button"
              disabled={isPublishing}
              onPress={() => {
                void recorder.play();
              }}
              style={[styles.secondaryButton, isPublishing ? styles.buttonDisabled : null]}
            >
              <Text style={styles.secondaryButtonText}>
                {recorder.isPlaying ? 'Playing' : 'Play'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isPublishing}
              onPress={() => {
                void handlePublish();
              }}
              style={[styles.primaryButton, isPublishing ? styles.buttonDisabled : null]}
            >
              <Text style={styles.primaryButtonText}>
                {isPublishing ? 'Publishing' : 'Publish'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Delete recording"
              accessibilityRole="button"
              disabled={isPublishing}
              onPress={handleDelete}
              style={[styles.iconButton, isPublishing ? styles.buttonDisabled : null]}
            >
              <Text style={styles.iconButtonText}>×</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void handleStart();
            }}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Read</Text>
          </Pressable>
        )}
      </View>

      {recorder.isPlaying ? (
        <View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: recorder.playbackProgressPercent },
              ]}
            />
          </View>
          <Text style={styles.playbackLabel}>{recorder.playbackLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
  actionRow: {
    alignItems: 'center',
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
    fontWeight: '800',
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 48,
    width: 48,
  },
  iconButtonText: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 26,
  },
  timerPill: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
  },
  timerText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  progressTrack: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    height: 12,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.accent,
    height: '100%',
  },
  playbackLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    paddingTop: spacing.xs,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  errorText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
});