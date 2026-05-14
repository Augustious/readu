import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useReadingHistory } from '../../shared/queries';
import { colors, spacing } from '../../shared/theme';
import type { ReadingHistoryItem } from '../../shared/types';

type ReadingHistoryScreenProps = {
  userId: string;
  onBack: () => void;
  onSelectCard: (cardId: string) => void;
};

export function ReadingHistoryScreen({
  userId,
  onBack,
  onSelectCard,
}: ReadingHistoryScreenProps) {
  const { data, isLoading, error, refetch } = useReadingHistory(userId);

  return (
    <View style={styles.screenStack}>
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>
        <Text style={styles.eyebrow}>History</Text>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.cardTitle}>Reading History</Text>
        <Text style={styles.bodyText}>
          Cards you&apos;ve started or completed.
        </Text>
      </View>

      {isLoading ? (
        <StateCard title="Loading history…" body="" />
      ) : error ? (
        <StateCard
          title="Unable to load history"
          body={error instanceof Error ? error.message : 'Please try again.'}
          actionLabel="Retry"
          onAction={() => void refetch()}
        />
      ) : !data || data.length === 0 ? (
        <StateCard
          title="No reading history yet"
          body="Start reading a card to track your progress here."
        />
      ) : (
        <View style={styles.list}>
          {data.map((item) => (
            <HistoryRow
              key={item.card.id}
              item={item}
              onPress={onSelectCard}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function HistoryRow({
  item,
  onPress,
}: {
  item: ReadingHistoryItem;
  onPress: (id: string) => void;
}) {
  const isCompleted = item.status === 'completed';
  const date = new Date(item.lastReadAt).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(item.card.id)}
      style={({ pressed }) => [styles.cardRow, pressed && styles.cardRowPressed]}
    >
      <View
        style={[
          styles.statusDot,
          isCompleted ? styles.statusDotCompleted : styles.statusDotStarted,
        ]}
      />
      <View style={styles.cardRowContent}>
        <Text style={styles.cardRowTitle} numberOfLines={1}>
          {item.card.title}
        </Text>
        <Text style={styles.cardRowMeta}>
          {item.card.author} · {item.card.level}
        </Text>
        <Text style={styles.dateText}>
          {isCompleted ? '✓ Completed' : '◦ In progress'} · {date}
        </Text>
      </View>
      <Text style={styles.cardRowChevron}>›</Text>
    </Pressable>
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
    <View style={styles.stateCard}>
      <Text style={styles.stateTitle}>{title}</Text>
      {body ? <Text style={styles.bodyText}>{body}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.actionButton}
        >
          <Text style={styles.actionButtonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screenStack: {
    gap: spacing.md,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  backButton: {
    justifyContent: 'center',
    minHeight: 44,
    paddingRight: spacing.sm,
  },
  backButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg,
    shadowColor: colors.peach,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  bodyText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  list: {
    gap: spacing.sm,
  },
  cardRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  cardRowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  statusDot: {
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  statusDotCompleted: {
    backgroundColor: '#4CAF50',
  },
  statusDotStarted: {
    backgroundColor: colors.sunshine,
  },
  cardRowContent: {
    flex: 1,
    gap: spacing.xs,
  },
  cardRowTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  cardRowMeta: {
    color: colors.textMuted,
    fontSize: 12,
  },
  dateText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  cardRowChevron: {
    color: colors.textMuted,
    fontSize: 20,
    fontWeight: '300',
  },
  stateCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  stateTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actionButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
});
