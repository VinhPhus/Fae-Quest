import { TaskCategory, TaskDifficulty } from '../types';

export interface CategoryMeta {
  id: TaskCategory;
  label: string;
  iconName: string;
  color: string;
  badgeBg: string;
}

export const CATEGORIES: Record<TaskCategory, CategoryMeta> = {
  'hoc-tap': {
    id: 'hoc-tap',
    label: 'Học tập',
    iconName: 'BookOpen',
    color: 'text-sky-700 dark:text-cyan-300',
    badgeBg: 'bg-cyan-500/15 border-cyan-500/35 text-sky-800 dark:text-cyan-300',
  },
  'cong-viec': {
    id: 'cong-viec',
    label: 'Công việc',
    iconName: 'Briefcase',
    color: 'text-blue-700 dark:text-blue-400',
    badgeBg: 'bg-blue-500/15 border-blue-500/35 text-blue-800 dark:text-blue-300',
  },
  'the-luc': {
    id: 'the-luc',
    label: 'Thể lực',
    iconName: 'Dumbbell',
    color: 'text-emerald-700 dark:text-emerald-400',
    badgeBg: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-800 dark:text-emerald-300',
  },
  'ca-nhan': {
    id: 'ca-nhan',
    label: 'Cá nhân',
    iconName: 'Heart',
    color: 'text-pink-700 dark:text-pink-400',
    badgeBg: 'bg-pink-500/15 border-pink-500/35 text-pink-800 dark:text-pink-300',
  },
  'sang-tao': {
    id: 'sang-tao',
    label: 'Sáng tạo',
    iconName: 'Palette',
    color: 'text-amber-700 dark:text-amber-300',
    badgeBg: 'bg-amber-500/15 border-amber-500/35 text-amber-800 dark:text-amber-300',
  },
};

export interface DifficultyMeta {
  id: TaskDifficulty;
  label: string;
  exp: number;
  coins: number;
  badgeClass: string;
  tagClass: string;
}

export const DIFFICULTIES: Record<TaskDifficulty, DifficultyMeta> = {
  easy: {
    id: 'easy',
    label: 'Khởi Động (Dễ)',
    exp: 30,
    coins: 2,
    badgeClass: 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/40 dark:border-emerald-400/40',
    tagClass: 'text-emerald-700 dark:text-emerald-400',
  },
  medium: {
    id: 'medium',
    label: 'Tiêu Chuẩn (Vừa)',
    exp: 60,
    coins: 5,
    badgeClass: 'bg-indigo-500/12 dark:bg-opal/30 text-indigo-800 dark:text-opal-light border-indigo-500/35 dark:border-opal-light/50',
    tagClass: 'text-indigo-700 dark:text-opal-light',
  },
  hard: {
    id: 'hard',
    label: 'Thử Thách (Khó)',
    exp: 110,
    coins: 10,
    badgeClass: 'bg-orange-500/15 dark:bg-fae/25 text-orange-800 dark:text-fae-light border-orange-500/40 dark:border-fae/50',
    tagClass: 'text-orange-700 dark:text-fae-light',
  },
  boss: {
    id: 'boss',
    label: 'Trùm Cuối Ngày',
    exp: 200,
    coins: 20,
    badgeClass: 'bg-rose-500/15 dark:bg-bargain text-rose-800 dark:text-rose-300 border-rose-500/45 dark:border-rose-400/60 shadow-lg ring-1 ring-rose-500/30',
    tagClass: 'text-rose-700 dark:text-rose-400 font-extrabold',
  },
};
