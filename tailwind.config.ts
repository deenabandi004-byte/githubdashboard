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
        bg: {
          primary: "#06060f",
          surface: "rgba(255, 255, 255, 0.03)",
          "surface-hover": "rgba(255, 255, 255, 0.06)",
        },
        border: {
          DEFAULT: "rgba(255, 255, 255, 0.06)",
          hover: "rgba(255, 255, 255, 0.12)",
        },
        text: {
          primary: "#e8e8f0",
          secondary: "#8b8fa3",
          muted: "#4b5069",
        },
        founders: "#f59e0b",
        orchestrator: "#8b5cf6",
        intelligence: "#06b6d4",
        channel: "#10b981",
        growth: "#ec4899",
        measurement: "#f97316",
        external: "#64748b",
        "tier-1": "#ef4444",
        "tier-2": "#f97316",
        "tier-3": "#eab308",
        "tier-4": "#64748b",
        "status-active": "#10b981",
        "status-building": "#f59e0b",
        "status-paused": "#64748b",
        "status-placeholder": "#334155",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
