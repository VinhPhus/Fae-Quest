/**
 * Centralized character & numeric input limits across FaeQuest.
 * Synchronized across UI inputs, counters, form validators, and backend assumptions.
 */
export const INPUT_LIMITS = {
  // Auth
  AUTH_NAME: 24,
  AUTH_EMAIL: 100,
  AUTH_PASSWORD: 64,

  // Profile & Settings
  PROFILE_DISPLAY_NAME: 24,
  PROFILE_BIO: 120,
  PROFILE_CUSTOM_TITLE: 32,
  PROFILE_URL: 500,

  // Quests (Kanban / Task)
  QUEST_TITLE: 80,
  QUEST_DESCRIPTION: 400,
  QUEST_SEARCH: 60,

  // Reward Shop
  SHOP_ITEM_NAME: 50,
  SHOP_ITEM_DESC: 160,
  SHOP_ITEM_COIN_MIN: 1,
  SHOP_ITEM_COIN_MAX: 999999,
  SHOP_ITEM_EMOJI: 4,

  // Chronicles / Journal
  JOURNAL_TITLE: 100,
  JOURNAL_CONTENT: 2000,

  // Chilly Healing
  CHILLY_SEARCH: 80,
  CHILLY_URL: 300,
  CHILLY_TRACK_NAME: 60,
  CHILLY_ARTIST_NAME: 60,

  // Admin Center
  ADMIN_SUBJECT: 100,
  ADMIN_CONTENT: 1000,
  ADMIN_ITEM_NAME: 60,
  ADMIN_ACHIEVEMENT_NAME: 60,
  ADMIN_USER_SEARCH: 50,
  ADMIN_URL: 500,
  ADMIN_CONFIRM_KEYWORD: 20,
} as const;

export const COUNTER_WARN_RATIO = 0.85;

export function getCounterToneClass(current: number, max: number): string {
  if (max <= 0) return 'text-fq-ink-3';
  if (current >= max) return 'text-fq-danger';
  if (current / max >= COUNTER_WARN_RATIO) return 'text-amber-600 dark:text-[#FFB26B]';
  return 'text-fq-ink-3';
}
