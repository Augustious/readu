import { useCallback, useEffect, useState } from 'react';

import {
  loadUserPreferences,
  saveUserPreferences,
  type UserPreferences,
} from './storage';
import type { Level } from './types';

type UseUserPreferencesResult = {
  isRestored: boolean;
  selectedLevel: Level;
  setSelectedLevel: (level: Level) => void;
};

export function useUserPreferences(): UseUserPreferencesResult {
  const [isRestored, setIsRestored] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>({
    selectedLevel: 'Beginner',
  });

  useEffect(() => {
    loadUserPreferences()
      .then((stored) => setPrefs(stored))
      .finally(() => setIsRestored(true));
  }, []);

  const setSelectedLevel = useCallback((level: Level) => {
    setPrefs((current) => ({ ...current, selectedLevel: level }));
    void saveUserPreferences({ selectedLevel: level });
  }, []);

  return {
    isRestored,
    selectedLevel: prefs.selectedLevel,
    setSelectedLevel,
  };
}
