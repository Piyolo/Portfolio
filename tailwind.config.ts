import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#05060E",
        surface: "rgba(255,255,255,0.03)",
        line: "rgba(255,255,255,0.08)",
        ink: "#EAECF5",
        muted: "#8A90A8",
        cyan: "#22D3EE",
        violet: "#A78BFA",
        pink: "#F472B6",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(34,211,238,0.25)",
        "glow-violet": "0 0 24px rgba(167,139,250,0.3)",
        card: "0 8px 32px rgba(0,0,0,0.4)",
      },
      backgroundImage: {
        "grad-cyan":
          "linear-gradient(135deg,#22D3EE,#A78BFA)",
        "grad-text":
          "linear-gradient(90deg,#22D3EE 0%,#A78BFA 50%,#F472B6 100%)",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        blink: "blink 1s step-start infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
        pulseGlow: "pulseGlow 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
