/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0B132B',
          dark: '#050B14',
          light: '#1C2D42',
        },
        gold: {
          DEFAULT: '#D4AF37',
          hover: '#C5A85C',
        },
        cream: {
          DEFAULT: '#F4F0E6',
          muted: '#A8A297',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
