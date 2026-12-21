import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e8f7ef",
          500: "#16845b",
          600: "#116e4b",
          700: "#0d573b",
        },
        surface: "#f6f8fb",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
