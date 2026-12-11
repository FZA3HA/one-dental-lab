import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#0B1728',
        navy: '#14263B',
        ink: '#17231E',
        paper: '#F4F0E7',
        offwhite: '#F4F0E7',
        platinum: '#C7CFD8',
        slate: '#718096',
        accent: '#A8813F',
        lab: {
          night: '#0B0B0B',
          coal: '#141210',
          cream: '#F5F1E8',
          sand: '#A39B8B',
          gold: '#C9A45C',
          goldlight: '#EED49A',
          green: '#128C4A',
        },
      },
      fontFamily: {
        sans: ['IBM Plex Sans Arabic', 'Tajawal', 'system-ui', 'sans-serif'],
        arabic: ['IBM Plex Sans Arabic', 'Tajawal', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 0 rgba(255,255,255,0.04) inset, 0 12px 32px rgba(11,23,40,0.12)',
        premium: '0 24px 64px rgba(11,23,40,0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config;
