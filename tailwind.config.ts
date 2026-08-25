import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0F",        // near-black base
        coal: "#121218",       // raised dark surface
        paper: "#F6F5F2",      // warm off-white (light bands)
        chalk: "#FFFFFF",
        smoke: "#9CA0AD",      // muted body text on dark
        slate2: "#4A4E58",     // muted body text on light
        pink: "#E93A7D",       // primary accent
        "pink-deep": "#C22460",
        gold: "#FFD84D",       // highlighter / stars accent
        line: "rgba(255,255,255,0.09)",
        "line-dark": "rgba(11,11,15,0.1)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 20px 60px rgba(0,0,0,0.35)",
        "card-light": "0 16px 48px rgba(11,11,15,0.08)",
        pink: "0 8px 28px rgba(233,58,125,0.35)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 30s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
