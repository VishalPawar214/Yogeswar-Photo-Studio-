/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#070707',
          900: '#0D0D0D',
          800: '#161616',
          700: '#222222',
        },
        gold: {
          300: '#F0D78C',
          400: '#E2BE5B',
          500: '#D4AF37',
          600: '#B89223',
          700: '#8F6F16',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
