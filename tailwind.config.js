/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "system-ui", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
      },
      colors: {
        ink: {
          950: "#101218",
          900: "#171b22",
          800: "#222833",
          700: "#343b48",
        },
        sand: {
          50: "#f7f4ee",
          100: "#efe8db",
          200: "#e2d6c2",
        },
        brass: {
          400: "#d4a373",
          500: "#c0844d",
          600: "#9a6533",
        },
      },
    },
  },
  plugins: [],
};
