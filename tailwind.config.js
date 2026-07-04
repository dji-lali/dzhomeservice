/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#0E9F6E',
          600: '#16a34a',
          700: '#057A55',
          800: '#166534',
          900: '#14532d',
        },
        surface: '#F8FAFC',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'card': '0 4px 14px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.1)',
        'card-hover': '0 10px 25px rgba(0,0,0,0.08), 0 2px 5px rgba(0,0,0,0.12)',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}