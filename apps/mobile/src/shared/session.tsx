import { useQuery } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';

import { demoUsers } from '../data/staticConfig';
import { apiGet } from './api';
import { loadCurrentUserId, saveCurrentUserId } from './storage';
import type { UserProfile } from './types';

type SessionContextValue = {
  currentUser: UserProfile;
  isRestored: boolean;
  users: UserProfile[];
  switchUser: (userId: string) => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserId] = useState<string>(demoUsers[0].id);
  const [isRestored, setIsRestored] = useState(false);

  const usersState = useQuery({
    queryFn: () => apiGet<UserProfile[]>('/users'),
    queryKey: ['users'],
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    loadCurrentUserId()
      .then((storedId) => {
        if (storedId) {
          setCurrentUserId(storedId);
        }
      })
      .finally(() => setIsRestored(true));
  }, []);

  const switchUser = useCallback((userId: string) => {
    setCurrentUserId(userId);
    void saveCurrentUserId(userId);
  }, []);

  const value = useMemo<SessionContextValue>(() => {
    const users = usersState.data?.length ? usersState.data : demoUsers;
    const currentUser =
      users.find((user) => user.id === currentUserId) ?? users[0];

    return {
      currentUser,
      isRestored,
      users,
      switchUser,
    };
  }, [currentUserId, isRestored, switchUser, usersState.data]);

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useCurrentUser() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error('useCurrentUser must be used inside CurrentUserProvider.');
  }

  return context;
}
