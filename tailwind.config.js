/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      colors: {
        primary: '#1a6b3c',
        'primary-dark': '#145430',
        'primary-light': '#e8f5e9',
      },
    },
  },
  plugins: [],
};
