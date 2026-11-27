/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#252525',
        indigo: '#172D46',
        vermilion: '#B84335',
        washi: '#F2EBDD',
        gold: '#B99A60',
      },
      fontFamily: {
        serif: ['"Noto Serif TC"', 'serif'],
        display: ['"Playfair Display"', '"Noto Serif TC"', 'serif'],
      },
    },
  },
  plugins: [],
};
