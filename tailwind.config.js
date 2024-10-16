/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        customGray: '#efeff1',
      },
      animation: {
        'spin-y': 'spinX 2s linear infinite',
      },
      keyframes: {
        spinX: {
          '0%': { transform: 'rotateY(0deg)' },
          '100%': { transform: 'rotateY(360deg)' },
        },
      },
      boxShadow: {
        'neon-blue': '0 0 10px #20d2f4, 0 0 20px #20d2f4, 0 0 30px #20d2f4, 0 0 40px #20d2f4',
      },
      zIndex: {
        '-1': '-1',
      },
      backgroundImage: {
        // Define a gradient using your custom color
        'custom-gradient': 'linear-gradient(to left, #20B08E, #1F3F2D)', // Adjust the second color as needed
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.border-neon-blue': {
          borderColor: '#20d2f4',
        },
        '.hover\\:shadow-neon-blue': {
          '&:hover': {
            boxShadow: '0 0 2px #20d2f4, 0 0 2px #20d2f4, 0 0 2px #20d2f4, 0 0 2px #20d2f4',

          },
        },
      });
    },
  ],
}
