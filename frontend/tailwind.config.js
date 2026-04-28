/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#1d4ed8',
        danger:  '#b91c1c',
        success: '#15803d',
        warning: '#b45309',
      },
      backgroundColor: {
        light: '#ffffff',
        dark: '#1a1a1a',
        'dark-secondary': '#2d2d2d',
        'dark-tertiary': '#3a3a3a',
      },
      textColor: {
        light: '#000000',
        'light-secondary': '#64748b',
        dark: '#ffffff',
        'dark-secondary': '#d1d5db',
      },
      borderColor: {
        light: '#e2e8f0',
        dark: '#404040',
      },
    },
  },
  plugins: [],
};
