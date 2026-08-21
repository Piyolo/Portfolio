import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0A0C0A",
        surface: "#0F130F",
        surface2: "#151B15",
        line: "#213021",
        ink: "#D9F2DA",
        muted: "#6B8A6D",
        mint: "#39FF88",
        mintDim: "#1F8C4C",
        amber: "#FF8A3D",
      },
      fontFamily: {
        display: ["var(--font-mono)", "monospace"],
        mono: ["var(--font-mono)", "monospace"],
        body: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        grid: "linear-gradient(to right, #1B221E 1px, transparent 1px), linear-gradient(to bottom, #1B221E 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "40px 40px",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        blink: "blink 1s step-start infinite",
        scan: "scan 2.4s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
