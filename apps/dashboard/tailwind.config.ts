import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0b0f17",
          subtle: "#111722",
          elevated: "#161e2c",
        },
        border: {
          DEFAULT: "#1f2a3a",
          strong: "#2a3851",
        },
        accent: {
          DEFAULT: "#3f8efc",
          subtle: "#1d3b66",
          contrast: "#ffffff",
        },
        text: {
          DEFAULT: "#e6ebf2",
          muted: "#8b96aa",
          subtle: "#5a6377",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
    },
  },
  plugins: [],
};

export default config;
