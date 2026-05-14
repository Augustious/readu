import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../../shared/theme';
import type { HanRecommendation, ReadingCard } from '../../shared/types';

type HomeScreenProps = {
  hanRecommendation: HanRecommendation | null;
  isLoading: boolean;
  loadError: string | null;
  readingCard: ReadingCard | null;
  onRetry: () => void;
  onStartReading: (cardId: string) => void;
};

export function HomeScreen({
  hanRecommendation,
  isLoading,
  loadError,
  readingCard,
  onRetry,
  onStartReading,
}: HomeScreenProps) {
  if (isLoading) {
    return (
      <StateCard
        title="Loading today's reading"
        body="Preparing your card and literary recommendation."
      />
    );
  }

  if (loadError) {
    return (
      <StateCard
        title="Unable to load Home"
        body={loadError}
        actionLabel="Try again"
        onAction={onRetry}
      />
    );
  }

  if (!readingCard || !hanRecommendation) {
    return (
      <StateCard
        title="No reading data yet"
        body="Seed data is missing. Please run the API database setup again."
      />
    );
  }

  return (
    <View style={styles.screenStack}>
      <View style={styles.heroCard}>
        <Text style={styles.eyebrow}>Today&apos;s CARD</Text>
        <Text style={styles.cardTitle}>{getBilingualTitle(readingCard)}</Text>
        <Text style={styles.cardMeta}>
          {readingCard.author} · {readingCard.genre} · {readingCard.level}
        </Text>
        <Text style={styles.chinesePreview}>{readingCard.original}</Text>
        <Text style={styles.bodyText}>{readingCard.context}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => onStartReading(readingCard.id)}
          style={styles.compactPrimaryButton}
        >
          <Text style={styles.compactPrimaryButtonText}>Try it!</Text>
        </Pressable>
      </View>

      <View style={styles.hanCard}>
        <View style={styles.compactSectionHeader}>
          <Text style={styles.sectionTitle}>汉字与文学 · Han Characters</Text>
          <Text style={styles.categoryPill}>文学</Text>
        </View>
        <View style={styles.hanCopy}>
          <Text style={styles.hanTitle}>{getBilingualTitle(hanRecommendation)}</Text>
          <Text style={styles.cardMeta}>
            {hanRecommendation.author} · {hanRecommendation.period ?? hanRecommendation.genre}
          </Text>
          <Text style={styles.bodyText}>{getCulturalIntro(hanRecommendation)}</Text>
        </View>
      </View>
    </View>
  );
}

function getBilingualTitle(card: ReadingCard) {
  const titles: Record<string, string> = {
    'Moonlit Night': '静夜思 · Moonlit Night',
    'Peach Blossom Spring': '桃花源记 · Peach Blossom Spring',
    'Tune: Prelude to Water Melody': '水调歌头 · Tune: Prelude to Water Melody',
    'The Peony Pavilion': '牡丹亭 · The Peony Pavilion',
    'River Snow': '江雪 · River Snow',
  };

  return titles[card.title] ?? card.title;
}

function getCulturalIntro(card: ReadingCard) {
  const intros: Record<string, string> = {
    'Peach Blossom Spring':
      '《桃花源记》描写渔人偶然进入一个与世隔绝的理想世界，桃花、溪流与村落共同构成中国文学中关于宁静生活的经典想象。Peach Blossom Spring imagines a hidden, peaceful world beyond ordinary life, and has become a lasting literary symbol of retreat, harmony, and longing.',
    'Moonlit Night':
      '《静夜思》用月光与故乡连接记忆，是中文学习者最容易进入的唐诗之一。Moonlit Night links moonlight with homesickness, making it one of the most approachable Tang poems for learners.',
  };

  return intros[card.title] ?? `${card.context} ${card.translation ?? ''}`.trim();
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
    <View style={styles.heroCard}>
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
  heroCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
    shadowColor: colors.peach,
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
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
  cardMeta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  chinesePreview: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 38,
  },
  bodyText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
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
  compactPrimaryButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 38,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  compactPrimaryButtonText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '900',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  errorText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  hanCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md,
  },
  compactSectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionHint: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  categoryPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  hanCopy: {
    gap: spacing.xs,
  },
  hanTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  hanOriginal: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 34,
  },
  textButton: {
    alignSelf: 'flex-start',
    minHeight: 36,
    justifyContent: 'center',
  },
  textButtonLabel: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '800',
  },
  section: {
    gap: spacing.sm,
  },
  levelSummary: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  levelChevron: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '800',
  },
  levelChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  levelChip: {
    backgroundColor: colors.surface,
    borderColor: colors.primarySoft,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  levelChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  levelChipText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  levelChipTextActive: {
    color: colors.surface,
  },
  levelDescription: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md,
  },
  helperTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
});
