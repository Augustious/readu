import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCurrentUser } from '../../shared/session';
import { colors, spacing } from '../../shared/theme';
import type { CommerceExtension } from '../../shared/types';

type ProfileScreenProps = {
  commerceExtension: CommerceExtension;
  onNavigate: (view: 'bookmarks' | 'history') => void;
};

export function ProfileScreen({ commerceExtension, onNavigate }: ProfileScreenProps) {
  const { currentUser, switchUser, users } = useCurrentUser();

  return (
    <View style={styles.screenStack}>
      <View style={styles.heroCard}>
        <Text style={styles.eyebrow}>Profile</Text>
        <Text style={styles.cardTitle}>Your reading journey</Text>
        <Text style={styles.bodyText}>
          Current demo user: {currentUser.name} (@{currentUser.handle})
        </Text>
        <View style={styles.userSwitchRow}>
          {users.map((user) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: currentUser.id === user.id }}
              key={user.id}
              onPress={() => switchUser(user.id)}
              style={[
                styles.userChip,
                currentUser.id === user.id ? styles.userChipActive : null,
              ]}
            >
              <Text
                style={[
                  styles.userChipText,
                  currentUser.id === user.id ? styles.userChipTextActive : null,
                ]}
              >
                {user.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.bodyText}>
          Track drafts, published readings, saved cards, and pronunciation
          practice. Commerce extensions are reserved for a later phase.
        </Text>
        <View style={styles.metricRow}>
          <Metric label="Drafts" value="4" />
          <Metric label="Likes" value="128" />
          <Metric label="Reads" value="12" />
        </View>

        <View style={styles.navRow}>
          <NavButton
            icon="🔖"
            label="Bookmarks"
            hint="Saved reading cards"
            onPress={() => onNavigate('bookmarks')}
          />
          <NavButton
            icon="📖"
            label="History"
            hint="Cards you've read"
            onPress={() => onNavigate('history')}
          />
        </View>
        {commerceExtension.enabled ? (
          <View style={styles.helperPanel}>
            <Text style={styles.helperTitle}>Support extension</Text>
            <Text style={styles.bodyText}>
              Future support flows will mount from{' '}
              {commerceExtension.futureEntry}.
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function NavButton({
  icon,
  label,
  hint,
  onPress,
}: {
  icon: string;
  label: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.navButton,
        pressed && styles.navButtonPressed,
      ]}
    >
      <Text style={styles.navButtonIcon}>{icon}</Text>
      <View style={styles.navButtonText}>
        <Text style={styles.navButtonLabel}>{label}</Text>
        <Text style={styles.navButtonHint}>{hint}</Text>
      </View>
      <Text style={styles.navButtonChevron}>›</Text>
    </Pressable>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.smallText}>{label}</Text>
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
  bodyText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  metricRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  userSwitchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  userChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  userChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  userChipText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  userChipTextActive: {
    color: colors.surface,
  },
  metricCard: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    flex: 1,
    padding: spacing.md,
  },
  metricValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  smallText: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  navRow: {
    gap: spacing.sm,
  },
  navButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  navButtonPressed: {
    backgroundColor: colors.primarySoft,
  },
  navButtonIcon: {
    fontSize: 22,
  },
  navButtonText: {
    flex: 1,
    gap: 2,
  },
  navButtonLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  navButtonHint: {
    color: colors.textMuted,
    fontSize: 12,
  },
  navButtonChevron: {
    color: colors.textMuted,
    fontSize: 20,
    fontWeight: '300',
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
});
