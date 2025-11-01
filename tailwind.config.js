/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#FFD700',
        dark: '#18181B',
        'dark-card': '#27272A',
        'dark-lighter': '#3F3F46',
      },
    },
  },
  plugins: [],
}