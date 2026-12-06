/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0B0B0C', soft: '#161618', mute: '#232327' },
        washi: { DEFAULT: '#F7F2E8', dark: '#EFE6D6', deep: '#E3D7C2' },
        crimson: { DEFAULT: '#B3122B', dark: '#870D20', light: '#D6405A' },
        gold: '#C6A15B',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Jost', 'Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(18px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
      },
      animation: { fadeUp: 'fadeUp .7s cubic-bezier(.22,.61,.36,1) both', fadeIn: 'fadeIn .6s ease both' },
      boxShadow: { soft: '0 18px 50px -24px rgba(11,11,12,.35)' },
    },
  },
  plugins: [],
}
