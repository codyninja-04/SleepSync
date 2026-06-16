import type { Config } from 'tailwindcss';

// Shift-type colours are referenced everywhere in the app, so they live here as
// named tokens. Day = amber, evening = blue, night = deep indigo, rest = green,
// off = gray. Keep these in sync with lib/shiftColors.ts.
const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        shift: {
          day: '#f59e0b',
          evening: '#3b82f6',
          night: '#4338ca',
          rest: '#22c55e',
          off: '#6b7280',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
