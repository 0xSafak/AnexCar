import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        anex: {
          white:         "#FFFFFF",
          bg:            "#F9FAFB",
          green:         "#2B4C3F",
          "green-2":     "#4B6B5E",
          "green-3":     "#6B8A7D",
          "green-light": "#8BA99C",
          "green-pale":  "#ABC8BB",
          charcoal:      "#1A1A1A",
          muted:         "#6B7280",
          border:        "#E5E7EB",
          error:         "#DC2626",
          warning:       "#D97706",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      maxWidth: {
        "8xl": "1400px",
      },
      boxShadow: {
        card:  "0 2px 12px rgba(0,0,0,0.06)",
        float: "0 8px 32px rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
