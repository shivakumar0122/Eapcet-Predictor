/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8eeff',
          100: '#c5d3ff',
          200: '#97b0ff',
          300: '#638aff',
          400: '#3b66ff',
          500: '#1a45ff',
          600: '#1235f5',
          700: '#0a24db',
          800: '#0718b1',
          900: '#04108a',
        },
        accent: {
          purple: '#7C3AED',
          violet: '#8B5CF6',
          cyan: '#06B6D4',
          emerald: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
        },
        dark: {
          50: '#1a1f35',
          100: '#141829',
          200: '#0e1220',
          300: '#0A0F1E',
          400: '#070c17',
          500: '#04080f',
        },
        glass: {
          light: 'rgba(255,255,255,0.08)',
          medium: 'rgba(255,255,255,0.12)',
          heavy: 'rgba(255,255,255,0.18)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #1a45ff 0%, #7C3AED 100%)',
        'gradient-dark': 'linear-gradient(180deg, #0A0F1E 0%, #141829 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)',
      },
    },
  },
  plugins: [],
};
