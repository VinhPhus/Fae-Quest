import type { Config } from 'tailwindcss';

export default {
  darkMode: ['selector', '.dark'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fq: {
          page: 'rgb(var(--fq-page-rgb) / <alpha-value>)',
          surface: 'rgb(var(--fq-surface-rgb) / <alpha-value>)',
          'surface-2': 'rgb(var(--fq-surface-2-rgb) / <alpha-value>)',
          'surface-3': 'rgb(var(--fq-surface-3-rgb) / <alpha-value>)',
          ink: 'rgb(var(--fq-ink-rgb) / <alpha-value>)',
          'ink-muted': 'rgb(var(--fq-ink-muted-rgb) / <alpha-value>)',
          'ink-2': 'var(--fq-ink-2)',
          'ink-3': 'var(--fq-ink-3)',
          line: 'var(--fq-line)',
          'line-2': 'var(--fq-line-2)',
          gold: 'rgb(var(--fq-gold-rgb) / <alpha-value>)',
          'gold-soft': 'var(--fq-gold-soft)',
          mint: 'rgb(var(--fq-mint-rgb) / <alpha-value>)',
          danger: 'rgb(var(--fq-danger-rgb) / <alpha-value>)',
        },
        // Obsidian & Steel Monochrome (6 Tiers)
        obsidian: {
          deep: '#06141B',      // Tier 1: Deepest Background
          surface: '#11212D',   // Tier 2: Primary Surface
          elevated: '#253745',  // Tier 3: Elevated Surface & Border
          accent: '#4A5C6A',    // Tier 4: Accent & Progress
          muted: '#9BA8AB',     // Tier 5: Muted Text & Secondary Icons
          silver: '#CCD0CF',    // Tier 6: Primary Text & CTA
        },
        // Mapped legacy tokens for seamless backward compatibility
        thorn: {
          DEFAULT: '#11212D',
          dark: '#06141B',
          light: '#253745',
        },
        bargain: {
          DEFAULT: '#253745',
          dark: '#11212D',
          light: '#4A5C6A',
        },
        opal: {
          DEFAULT: '#4A5C6A',
          dark: '#253745',
          light: '#9BA8AB',
        },
        fae: {
          DEFAULT: '#CCD0CF',
          dark: '#9BA8AB',
          light: '#FFFFFF',
        },
        parchment: '#CCD0CF',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        rpg: ['"Playfair Display"', '"Cormorant Garamond"', 'serif'],
        cinzel: ['"Cinzel"', 'serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
