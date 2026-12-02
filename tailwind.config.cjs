// tailwind.config.cjs
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#FDFCFA',
        ink: '#141311',
        amberPhoto: '#F1A73A',
        amberSoft: '#FDCC6F',
        tealPhoto: '#519AAB',
        cyanPhoto: '#10C3C8',
        coralPhoto: '#F28B7D',
      },
    },
  },
  plugins: [],
};
