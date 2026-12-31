/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#030611',
          900: '#060b1f',
          800: '#0b1433',
          700: '#13204a',
        },
        gold: {
          100: '#fff5dc',
          200: '#ffe6a8',
          300: '#ffd275',
          400: '#f5b841',
          500: '#e29a21',
        },
        champagne: '#f7e7ce',
        blush: {
          200: '#fbd3dd',
          300: '#f4a7b9',
          400: '#e87f98',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        lantern: '0 0 60px rgba(255, 198, 92, 0.45), 0 0 120px rgba(245, 166, 35, 0.25)',
        glow: '0 0 32px rgba(255, 210, 117, 0.35)',
        blushGlow: '0 0 32px rgba(244, 167, 185, 0.3)',
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3.5s ease-in-out infinite',
        'shimmer': 'shimmer 3s linear infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(-1.2deg)' },
          '50%': { transform: 'translateY(-14px) rotate(1.2deg)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.75', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.04)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
    },
  },
  plugins: [],
};
