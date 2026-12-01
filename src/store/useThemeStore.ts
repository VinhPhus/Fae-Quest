import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'faequest_device_theme';

const META_THEME_COLOR: Record<ThemeMode, string> = {
  dark: '#06141B',
  light: '#F4F1EA',
};

export function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.style.colorScheme = theme;

  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', META_THEME_COLOR[theme]);
  }
}

function persistDeviceTheme(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Omit<Document, 'startViewTransition'> & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

interface ThemeState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode, origin?: { x: number; y: number }) => void;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

function commitThemeChange(nextTheme: ThemeMode, setState: (partial: Partial<ThemeState>) => void): void {
  persistDeviceTheme(nextTheme);
  applyThemeToDocument(nextTheme);
  setState({ theme: nextTheme });
}

function runWithViewTransition(
  nextTheme: ThemeMode,
  setState: (partial: Partial<ThemeState>) => void,
  origin?: { x: number; y: number }
): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    commitThemeChange(nextTheme, setState);
    return;
  }

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const doc = document as DocumentWithViewTransition;

  if (prefersReduced || typeof doc.startViewTransition !== 'function') {
    commitThemeChange(nextTheme, setState);
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  try {
    const transition = doc.startViewTransition(() => {
      commitThemeChange(nextTheme, setState);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 520,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Fallback already committed DOM state
      });
  } catch {
    commitThemeChange(nextTheme, setState);
  }
}

const initialTheme = readStoredTheme();
if (typeof document !== 'undefined') {
  applyThemeToDocument(initialTheme);
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initialTheme,
  setTheme: (nextTheme, origin) => {
    if (get().theme === nextTheme) {
      applyThemeToDocument(nextTheme);
      persistDeviceTheme(nextTheme);
      return;
    }
    runWithViewTransition(nextTheme, set, origin);
  },
  toggleTheme: (origin) => {
    const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    runWithViewTransition(nextTheme, set, origin);
  },
}));
