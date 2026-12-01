const STORAGE_PREFIX = 'faequest';
export const LAST_ACTIVE_USER_ID_KEY = `${STORAGE_PREFIX}:last_active_user_id`;

/**
 * Unprefixed keys from older versions that could leak state across accounts
 * on the same browser.
 */
export const LEGACY_USER_SCOPED_LOCAL_KEYS = [
  'faequest_custom_shop_items',
  'faequest_oath_accepted',
  'faequest_streak_celebrated_date',
  'faequest_last_seen_announcement_time',
  'faequest_local_admin_assets',
  'faequest_local_season_announcements',
  'faequest_hunter_id',
] as const;

export const LEGACY_USER_SCOPED_SESSION_KEYS = [
  'faequest_quick_completions',
] as const;

export function getUserStorageKey(userId: string, key: string): string {
  return `${STORAGE_PREFIX}:${userId}:${key}`;
}

export function getUserScopedLocalItem(
  userId: string | null | undefined,
  key: string
): string | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    return localStorage.getItem(getUserStorageKey(userId, key));
  } catch {
    return null;
  }
}

export function setUserScopedLocalItem(
  userId: string | null | undefined,
  key: string,
  value: string
): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    localStorage.setItem(getUserStorageKey(userId, key), value);
  } catch {
    // Ignore storage quota errors
  }
}

export function removeUserScopedLocalItem(
  userId: string | null | undefined,
  key: string
): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    localStorage.removeItem(getUserStorageKey(userId, key));
  } catch {
    // Ignore errors
  }
}

export function getUserScopedSessionItem(
  userId: string | null | undefined,
  key: string
): string | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    return sessionStorage.getItem(getUserStorageKey(userId, key));
  } catch {
    return null;
  }
}

export function setUserScopedSessionItem(
  userId: string | null | undefined,
  key: string,
  value: string
): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    sessionStorage.setItem(getUserStorageKey(userId, key), value);
  } catch {
    // Ignore storage quota errors
  }
}

export function getLastActiveUserId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(LAST_ACTIVE_USER_ID_KEY);
  } catch {
    return null;
  }
}

export function setLastActiveUserId(userId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (userId) {
      localStorage.setItem(LAST_ACTIVE_USER_ID_KEY, userId);
    } else {
      localStorage.removeItem(LAST_ACTIVE_USER_ID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Purges unprefixed legacy keys and any stale focus/user temporary keys on logout
 * so the next signed-in account starts strictly from a clean slate.
 */
export function purgeLegacyUserStorage(currentUserId?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    LEGACY_USER_SCOPED_LOCAL_KEYS.forEach((key) => {
      localStorage.removeItem(key);
    });
    LEGACY_USER_SCOPED_SESSION_KEYS.forEach((key) => {
      sessionStorage.removeItem(key);
    });

    if (currentUserId) {
      sessionStorage.removeItem(
        getUserStorageKey(currentUserId, 'quick_completions')
      );
    }

    // Strip any leaked shopItems from older persisted global UI preference cache
    const uiPrefsRaw = localStorage.getItem('faequest_ui_preferences');
    if (uiPrefsRaw) {
      try {
        const parsed = JSON.parse(uiPrefsRaw);
        if (parsed?.state && 'shopItems' in parsed.state) {
          delete parsed.state.shopItems;
          localStorage.setItem('faequest_ui_preferences', JSON.stringify(parsed));
        }
      } catch {
        // Ignore malformed JSON
      }
    }
  } catch {
    // Ignore storage cleanup errors
  }
}
