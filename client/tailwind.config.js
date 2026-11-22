/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#FF385C',
          dark: '#E31C5F',
          light: '#FFF1F3',
          blue: '#006EFE',
          blueDark: '#0057CC',
        },
        night: {
          canvas: '#000000',
          surface: '#0A0A0A',
          elevated: '#141414',
          border: '#1F1F1F',
          borderSubtle: '#262626',
          text: '#EDEDED',
          textSecondary: '#9CA3AF',
          accent: '#006EFE',
          accentHover: '#0057CC',
        },
      },
      fontFamily: {
        sans: ['"Geist"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"Geist Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-blue': '0 0 25px -5px rgba(0, 110, 254, 0.35)',
        'glow-blue-lg': '0 0 40px -10px rgba(0, 110, 254, 0.45)',
      },
    },
  },
  plugins: [],
};
