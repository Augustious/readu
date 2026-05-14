import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { commerceExtension, tabs } from './src/data/staticConfig';
import { BookmarkListScreen } from './src/features/bookmarks/BookmarkListScreen';
import { CollectionDetailScreen } from './src/features/collections/CollectionDetailScreen';
import { FeedDetailScreen } from './src/features/feed/FeedDetailScreen';
import { FeedScreen } from './src/features/feed/FeedScreen';
import { HomeScreen } from './src/features/home/HomeScreen';
import { ProfileScreen } from './src/features/profile/ProfileScreen';
import { ReadingHistoryScreen } from './src/features/profile/ReadingHistoryScreen';
import { ReaderScreen } from './src/features/reader/ReaderScreen';
import {
  queryKeys,
  queryClient,
  useHanRecommendation,
  useReadingCard,
  useRandomReadingCard,
  useTodayCard,
} from './src/shared/queries';
import { CurrentUserProvider, useCurrentUser } from './src/shared/session';
import { colors, spacing } from './src/shared/theme';
import type {
  AppTab,
  FeedItem,
  ReadingMode,
  RecordingState,
} from './src/shared/types';

type ProfileView = 'main' | 'bookmarks' | 'history';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CurrentUserProvider>
        <AppShell />
      </CurrentUserProvider>
    </QueryClientProvider>
  );
}

function AppShell() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [readingMode, setReadingMode] = useState<ReadingMode>('challenge');
  const [recordingState, setRecordingState] =
    useState<RecordingState>('idle');
  const [selectedFeedItem, setSelectedFeedItem] = useState<FeedItem | null>(
    null,
  );
  const [selectedReadingCardId, setSelectedReadingCardId] = useState<
    string | null
  >(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [profileView, setProfileView] = useState<ProfileView>('main');
  const { currentUser } = useCurrentUser();
  const todayCardState = useTodayCard();
  const selectedCardState = useReadingCard(selectedReadingCardId);
  const hanRecommendationState = useHanRecommendation();
  const randomCardMutation = useRandomReadingCard();
  const activeReadingCard = selectedReadingCardId
    ? selectedCardState.data ?? null
    : todayCardState.data ?? null;
  const androidNavigationOffset = Platform.OS === 'android' ? spacing.xl : 0;

  const modeDescription = useMemo(() => {
    const readingCard = activeReadingCard;
    if (!readingCard) {
      return 'Loading reading support from the API.';
    }

    if (readingMode === 'assist') {
      return readingCard.pinyin ?? 'Pinyin is not available for this card yet.';
    }

    if (readingMode === 'understand') {
      return (
        readingCard.translation ??
        'Translation is not available for this card yet.'
      );
    }

    return 'Challenge mode hides hints first. Switch modes when you need support.';
  }, [activeReadingCard, readingMode]);

  const retryHomeData = () => {
    void todayCardState.refetch();
    void hanRecommendationState.refetch();
  };

  const requestRandomCard = async () => {
    try {
      const card = await randomCardMutation.mutateAsync(activeReadingCard?.id);
      queryClient.setQueryData(queryKeys.readingCard(card.id), card);
      setSelectedReadingCardId(card.id);
      setReadingMode('challenge');
      setRecordingState('idle');
    } catch {
      // The mutation error is surfaced through ReaderScreen loadError.
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="auto" />
      <View style={styles.shell}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>ReadU Demo</Text>
            <Text style={styles.headerTitle}>Speak Chinese Loudly</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: 120 + androidNavigationOffset },
          ]}
        >
          {activeTab === 'home' ? (
            selectedCollectionId ? (
              <CollectionDetailScreen
                collectionId={selectedCollectionId}
                onBack={() => setSelectedCollectionId(null)}
                onSelectCard={(cardId) => {
                  setSelectedCollectionId(null);
                  setSelectedReadingCardId(cardId);
                  setActiveTab('card');
                }}
              />
            ) : (
              <HomeScreen
                hanRecommendation={hanRecommendationState.data ?? null}
                isLoading={
                  todayCardState.isLoading || hanRecommendationState.isLoading
                }
                loadError={
                  getErrorMessage(todayCardState.error) ??
                  getErrorMessage(hanRecommendationState.error)
                }
                readingCard={todayCardState.data ?? null}
                onRetry={retryHomeData}
                onStartReading={(cardId) => {
                  setSelectedReadingCardId(cardId);
                  setActiveTab('card');
                }}
              />
            )
          ) : null}

          {activeTab === 'card' ? (
            <ReaderScreen
              isLoading={
                selectedReadingCardId
                  ? selectedCardState.isLoading
                  : todayCardState.isLoading
              }
              isChangingCard={randomCardMutation.isPending}
              loadError={
                getErrorMessage(todayCardState.error) ??
                getErrorMessage(selectedCardState.error) ??
                getErrorMessage(randomCardMutation.error)
              }
              modeDescription={modeDescription}
              readingCard={activeReadingCard}
              onRequestRandomCard={() => {
                void requestRandomCard();
              }}
              onRetry={() => {
                void todayCardState.refetch();
                void selectedCardState.refetch();
              }}
              readingMode={readingMode}
              onModeChange={setReadingMode}
              recordingState={recordingState}
              onRecordingStateChange={setRecordingState}
              onPublishSuccess={(recording) => {
                setSelectedFeedItem(recording);
                setActiveTab('feed');
              }}
            />
          ) : null}

          {activeTab === 'feed' ? (
            selectedFeedItem ? (
              <FeedDetailScreen
                item={selectedFeedItem}
                onBack={() => setSelectedFeedItem(null)}
                onStartReading={(cardId) => {
                  setSelectedReadingCardId(cardId);
                  setSelectedFeedItem(null);
                  setActiveTab('card');
                }}
              />
            ) : (
              <FeedScreen onSelectFeedItem={setSelectedFeedItem} />
            )
          ) : null}

          {activeTab === 'profile' ? (
            profileView === 'bookmarks' ? (
              <BookmarkListScreen
                userId={currentUser.id}
                onBack={() => setProfileView('main')}
                onSelectCard={(cardId) => {
                  setProfileView('main');
                  setSelectedReadingCardId(cardId);
                  setActiveTab('card');
                }}
              />
            ) : profileView === 'history' ? (
              <ReadingHistoryScreen
                userId={currentUser.id}
                onBack={() => setProfileView('main')}
                onSelectCard={(cardId) => {
                  setProfileView('main');
                  setSelectedReadingCardId(cardId);
                  setActiveTab('card');
                }}
              />
            ) : (
              <ProfileScreen
                commerceExtension={commerceExtension}
                onNavigate={setProfileView}
              />
            )
          ) : null}
        </ScrollView>

        <View
          style={[styles.tabBar, { bottom: spacing.md + androidNavigationOffset }]}
        >
          {tabs.map((tab) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === tab.key }}
              key={tab.key}
              onPress={() => {
                setActiveTab(tab.key);
                if (tab.key !== 'feed') {
                  setSelectedFeedItem(null);
                }
                if (tab.key !== 'home') {
                  setSelectedCollectionId(null);
                }
                if (tab.key !== 'profile') {
                  setProfileView('main');
                }
              }}
              style={[
                styles.tabButton,
                activeTab === tab.key ? styles.tabButtonActive : null,
              ]}
            >
              <Text
                style={[
                  styles.tabLabel,
                  activeTab === tab.key ? styles.tabLabelActive : null,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : null;
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  shell: {
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    maxWidth: 240,
  },
  content: {
    padding: spacing.md,
  },
  tabBar: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    bottom: spacing.md,
    flexDirection: 'row',
    gap: spacing.xs,
    left: spacing.md,
    padding: spacing.xs,
    position: 'absolute',
    right: spacing.md,
  },
  tabButton: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
  },
  tabButtonActive: {
    backgroundColor: colors.primarySoft,
  },
  tabLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: colors.primary,
  },
});
