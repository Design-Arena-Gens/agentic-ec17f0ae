import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./styles/**/*.{ts,tsx,css}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eef4ff",
          100: "#d9e4ff",
          200: "#b3caff",
          300: "#84a4ff",
          400: "#527cff",
          500: "#365ff3",
          600: "#284ad6",
          700: "#2037a9",
          800: "#1f3184",
          900: "#1d2b66"
        }
      }
    }
  },
  plugins: []
};

export default config;
