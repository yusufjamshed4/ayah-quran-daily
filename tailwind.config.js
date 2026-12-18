/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F7F7F5',
        surface: '#FFFFFF',
        charcoal: '#171717',
        deep: '#222222',
        darkgrey: '#3A3A3A',
        muted: '#8A8A8A',
        border: '#E7E7E4',
        warm: '#D8D2C8',
        accent: '#B8A88A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        arabic: ['"Amiri Quran"', 'serif'],
      },
      borderRadius: { '2xl': '1.25rem', '3xl': '1.75rem' },
    },
  },
  plugins: [],
};
