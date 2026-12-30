import type { Config } from "tailwindcss";
import path from "path";

const srcRoot = path.resolve(__dirname, "src").replace(/\\/g, "/");

const config: Config = {
  darkMode: ["class"],
  content: [
    `${srcRoot}/pages/**/*.{js,ts,jsx,tsx,mdx}`,
    `${srcRoot}/components/**/*.{js,ts,jsx,tsx,mdx}`,
    `${srcRoot}/app/**/*.{js,ts,jsx,tsx,mdx}`,
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg-primary)",
        card: "var(--bg-card)",
        "card-elevated": "var(--bg-elevated)",
        border: "var(--border-color)",
        foreground: "var(--text-primary)",
        muted: "var(--text-muted)",
        accent: {
          DEFAULT: "#8B5CF6",
          foreground: "#FFFFFF",
          secondary: "#06B6D4",
        },
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
