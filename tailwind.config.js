/** @type {import('tailwindcss').Config} */
export default {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
    './node_modules/@tremor/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        secondary: 'var(--color-secondary)',
        body: 'var(--color-black)',
        black: 'var(--color-body)',
        // secondary: 'var(--color-light)',
        text: 'var(--color-text)',
        tertiary: 'var(--tertiary-color)',
        'custom-black': '#584DACAB',
        customGray: '#efeff1',
        dashboard: {
          blue: '#4361ee',
          teal: '#0ea5e9',
          purple: '#8b5cf6',
          pink: '#ec4899',
          orange: '#f97316',
          green: '#10b981',
        },
        'teal-primary': 'var(--teal-primary)',
        'teal-secondary': 'var(--teal-secondary)',
        'teal-light': 'var(--teal-light)',
        'teal-dark': 'var(--teal-dark)',
        'teal-hover': 'var(--teal-hover)',
        tremor: {
          brand: {
            faint: '#eff6ff', // blue-50
            muted: '#bfdbfe', // blue-200
            subtle: '#60a5fa', // blue-400
            DEFAULT: '#3b82f6', // blue-500
            emphasis: '#1d4ed8', // blue-700
            inverted: '#ffffff', // white
          },
          background: {
            muted: '#f9fafb', // gray-50
            subtle: '#f3f4f6', // gray-100
            DEFAULT: '#ffffff', // white
            emphasis: '#374151', // gray-700
          },
          border: { DEFAULT: '#e5e7eb' }, // gray-200
          ring: { DEFAULT: '#e5e7eb' }, // gray-200
          content: {
            subtle: '#9ca3af', // gray-400
            DEFAULT: '#6b7280', // gray-500
            emphasis: '#374151', // gray-700
            strong: '#111827', // gray-900
            inverted: '#ffffff', // white
          },
        },
      },

      keyframes: {
        spinX: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(360deg)' },
        },
        vibrate: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-10px)' },
          '75%': { transform: 'translateX(10px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'pulse-scale': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },

      animation: {
        'spin-y': 'spinX 2s linear infinite',
        vibrate: 'vibrate 0.3s ease-in-out 2',
        'fade-in': 'fadeIn 0.3s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'fade-in-up': 'fadeInUp 0.6s ease-out',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'pulse-scale': 'pulse-scale 2s infinite',
        'slide-up': 'slideUp 0.3s ease-out',
      },

      boxShadow: {
        'neon-blue': '0 0 10px #20d2f4, 0 0 20px #20d2f4, 0 0 30px #20d2f4, 0 0 40px #20d2f4',
      },

      zIndex: {
        '-1': '-1',
      },

      backgroundImage: {
        'custom-gradient': 'linear-gradient(to left, #20B08E, #1F3F2D)',
      },
    },
  },
  plugins: [
    require('tailwind-scrollbar'),
    function ({ addUtilities }) {
      addUtilities({
        '.border-neon-blue': {
          borderColor: '#20d2f4',
        },
        '.hover\\:shadow-neon-blue': {
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover': {
              boxShadow: '0 0 2px #20d2f4, 0 0 2px #20d2f4, 0 0 2px #20d2f4, 0 0 2px #20d2f4',
            },
          },
        },
        'input[type="number"]::-webkit-outer-spin-button, input[type="number"]::-webkit-inner-spin-button':
          {
            '@apply appearance-none': {},
            margin: '0',
          },
        'input[type="number"]': {
          '@apply appearance-none': {},
        },
        '.backdrop-blur-sm': {
          'backdrop-filter': 'blur(4px)',
        },
        '.min-touch-target': {
          'min-width': '44px',
          'min-height': '44px',
        },
        '.pb-safe': {
          'padding-bottom': 'env(safe-area-inset-bottom)',
        },
        '.pt-safe': {
          'padding-top': 'env(safe-area-inset-top)',
        },
      });
    },
  ],
};
