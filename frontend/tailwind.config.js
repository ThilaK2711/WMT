/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#1d4ed8',
        danger:  '#b91c1c',
        success: '#15803d',
        warning: '#b45309',
      },
    },
  },
  plugins: [],
};
