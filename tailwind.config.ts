import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#FAF7F2",
          subtle: "#F3EDE3",
          card: "#FFFFFF",
        },
        burgundy: {
          DEFAULT: "#790D1B",
          deep: "#4D0516",
          hover: "#590813",
          light: "#A31627",
          dark: "#3F050D",
        },
        darkSurface: {
          DEFAULT: "#19090C",
          elevated: "#250F14",
          soft: "#34181E",
        },
        mainText: {
          DEFAULT: "#211A19",
          muted: "#716B69",
          subtle: "#968F8C",
        },
        champagne: {
          DEFAULT: "#B48B4F",
          light: "#D8BC8E",
          subtle: "#F1E7D5",
          dark: "#8F6A35",
        },
        roseSurface: {
          DEFAULT: "#F3E8E7",
          subtle: "#FAFAF8",
        },
        tpBorder: {
          DEFAULT: "#E8DED5",
          subtle: "#F0E8DF",
          strong: "#D4C7BA",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "Cambria", "serif"],
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        fine: "0 1px 3px rgba(33, 26, 25, 0.05)",
        card: "0 2px 8px -2px rgba(33, 26, 25, 0.06), 0 1px 4px -1px rgba(33, 26, 25, 0.04)",
        elevated: "0 12px 30px -6px rgba(33, 26, 25, 0.12), 0 4px 12px -2px rgba(33, 26, 25, 0.06)",
        modal: "0 24px 48px -12px rgba(25, 9, 12, 0.25)",
      },
      borderRadius: {
        tp: "0.5rem",
        "tp-lg": "0.75rem",
        "tp-xl": "1rem",
        "tp-2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
