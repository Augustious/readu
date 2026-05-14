import type {
  AppTab,
  CommerceExtension,
  Level,
  UserProfile,
} from '../shared/types';

export const tabs: Array<{ key: AppTab; label: string }> = [
  { key: 'home', label: 'Home' },
  { key: 'card', label: 'Card' },
  { key: 'feed', label: 'Feed' },
  { key: 'profile', label: 'Profile' },
];

export const levelDescriptions: Record<Level, string> = {
  Beginner:
    '20-50 characters. Short, friendly passages with more reading support.',
  Intermediate:
    '50-120 characters. A little more context, rhythm, and classical flavor.',
  Advanced:
    '120-200 characters. Richer language for confident readers and performers.',
};

export const commerceExtension: CommerceExtension = {
  enabled: false,
  futureEntry: 'recording-support-sheet',
};

export const demoUsers: UserProfile[] = [
  { id: 'user-sora', name: 'Sora Kim', handle: 'sora_cn', languageLevel: 'Beginner' },
  { id: 'user-maya', name: 'Maya Chen', handle: 'maya_reads', languageLevel: 'Intermediate' },
  { id: 'user-alex', name: 'Alex Wu', handle: 'alex_voice', languageLevel: 'Advanced' },
];
