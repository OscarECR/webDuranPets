/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'DM Sans', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fef7ee',
          100: '#fdedd6',
          200: '#fad7ac',
          300: '#f6ba77',
          400: '#f19440',
          500: '#ed761a',
          600: '#de5c10',
          700: '#b84410',
          800: '#933615',
          900: '#772f14',
          950: '#3f1508',
        },
        pet: {
          cream: '#fef9f3',
          brown: '#6b4423',
          bark: '#8b6914',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'fade-in-up': 'fadeInUp 0.5s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgb(0 0 0 / 0.07), 0 10px 20px -2px rgb(0 0 0 / 0.04)',
        'card': '0 4px 24px -4px rgb(0 0 0 / 0.06), 0 4px 12px -2px rgb(0 0 0 / 0.04)',
        'card-hover': '0 24px 48px -12px rgb(237 118 26 / 0.18), 0 12px 24px -8px rgb(0 0 0 / 0.08)',
        'inner-soft': 'inset 0 1px 2px rgb(255 255 255 / 0.05)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      spacing: {
        'section': '5rem',      /* 80px - padding vertical secciones */
        'section-lg': '7rem',   /* 112px - lg */
      },
    },
  },
  plugins: [],
};
