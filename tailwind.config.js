/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta de Pulso: índigo profundo (marca), naranja de energía (acento) y fondos fríos.
        marca: {
          50: '#eef0ff',
          100: '#dfe3ff',
          200: '#c3c9fb',
          500: '#4b47d6',
          600: '#3d38b8',
          700: '#302c93',
          800: '#221f6b',
          900: '#16144a',
        },
        acento: { 50: '#fff3ec', 100: '#ffe1cf', 400: '#f9874a', 500: '#d9480f', 600: '#b93b0b', 700: '#8f2e09' },
        fondo: { 50: '#f7f8fb', 100: '#eef0f6', 200: '#e0e4ee', 300: '#c8cfdd' },
      },
      fontFamily: {
        display: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        sans: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
