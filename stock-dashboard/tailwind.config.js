/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 10px 25px -10px rgb(0 0 0 / 0.15)",
      },
    },
  },
  darkMode: "class",
  plugins: [],
};
