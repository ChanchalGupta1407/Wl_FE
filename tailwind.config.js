/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
        body: "var(--color-black)",
        black: "var(--color-body)",
        primary: "var( --color-white)",
        secondary: "var(--color-light)",
        text: "var(--color-text)",
        tersary: "var( --tersary-color)",
        "custom-black": "#584DACAB",
        customGray: "#efeff1",
      },
      animation: {
        "spin-y": "spinX 2s linear infinite",
        vibrate: "vibrate 0.3s ease-in-out 2",
      },
      keyframes: {
        spinX: {
          "0%": { transform: "rotateY(0deg)" },
          "100%": { transform: "rotateY(360deg)" },
        },
        vibrate: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-10px)" },
          "75%": { transform: "translateX(10px)" },
        },
      },
      boxShadow: {
        "neon-blue":
          "0 0 10px #20d2f4, 0 0 20px #20d2f4, 0 0 30px #20d2f4, 0 0 40px #20d2f4",
      },
      zIndex: {
        "-1": "-1",
      },
      backgroundImage: {
        // Define a gradient using your custom color
        "custom-gradient": "linear-gradient(to left, #20B08E, #1F3F2D)", // Adjust the second color as needed
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        ".border-neon-blue": {
          borderColor: "#20d2f4",
        },
        ".hover\\:shadow-neon-blue": {
          "&:hover": {
            boxShadow:
              "0 0 2px #20d2f4, 0 0 2px #20d2f4, 0 0 2px #20d2f4, 0 0 2px #20d2f4",
          },
        },
        'input[type="number"]::-webkit-outer-spin-button, input[type="number"]::-webkit-inner-spin-button':
          {
            "@apply appearance-none": {},
            margin: "0",
          },
        'input[type="number"]': {
          "@apply appearance-none": {},
        },
      });
    },
  ],
};
