import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f0f3f9", 100: "#dae1ef", 200: "#b6c4df", 300: "#8aa0cb",
          400: "#5f7cb4", 500: "#42619c", 600: "#334d7e", 700: "#2a3f66",
          800: "#1d2b47", 900: "#131d33", 950: "#0b1322",
        },
        gold: {
          50: "#fbf7ec", 100: "#f5ead0", 200: "#ebd29c", 300: "#e0b962",
          400: "#d6a23a", 500: "#c4892a", 600: "#a86c22", 700: "#874f1f",
          800: "#714020", 900: "#61361f", 950: "#381b0e",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
