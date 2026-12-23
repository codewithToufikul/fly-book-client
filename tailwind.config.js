/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: { primary: '#1450B4', sky: '#38BDF8', ink: '#0F1B2D', bg: '#F6F9FF' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Hind Siliguri"', 'Poppins', 'sans-serif'],
      },
      borderRadius: { card: '16px' },
    },
  },
  plugins: [require('daisyui')],
  
}
