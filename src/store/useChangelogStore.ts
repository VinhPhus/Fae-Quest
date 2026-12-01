import { create } from 'zustand';
import { CURRENT_APP_VERSION } from '../data/changelogs';

export const SEEN_CHANGELOG_STORAGE_KEY = 'faequest_seen_changelog_version';

function readSeenVersion(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(SEEN_CHANGELOG_STORAGE_KEY);
  } catch {
    return null;
  }
}

function persistSeenVersion(version: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SEEN_CHANGELOG_STORAGE_KEY, version);
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

interface ChangelogState {
  seenVersion: string | null;
  markChangelogSeen: () => void;
}

const initialSeen = readSeenVersion();

export const useChangelogStore = create<ChangelogState>((set) => ({
  seenVersion: initialSeen,
  markChangelogSeen: () => {
    persistSeenVersion(CURRENT_APP_VERSION);
    set({ seenVersion: CURRENT_APP_VERSION });
  },
}));
