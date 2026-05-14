import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  CURRENT_USER_ID: '@readu/current_user_id',
  USER_PREFERENCES: '@readu/user_preferences',
} as const;

export type UserPreferences = {
  selectedLevel: 'Beginner' | 'Intermediate' | 'Advanced';
};

const DEFAULT_PREFERENCES: UserPreferences = {
  selectedLevel: 'Beginner',
};

export async function loadCurrentUserId(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(KEYS.CURRENT_USER_ID);
  } catch {
    return null;
  }
}

export async function saveCurrentUserId(userId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.CURRENT_USER_ID, userId);
  } catch {
    // Storage failure is non-fatal; session still works in memory
  }
}

export async function loadUserPreferences(): Promise<UserPreferences> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER_PREFERENCES);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function saveUserPreferences(
  prefs: Partial<UserPreferences>,
): Promise<void> {
  try {
    const current = await loadUserPreferences();
    await AsyncStorage.setItem(
      KEYS.USER_PREFERENCES,
      JSON.stringify({ ...current, ...prefs }),
    );
  } catch {
    // Storage failure is non-fatal
  }
}
