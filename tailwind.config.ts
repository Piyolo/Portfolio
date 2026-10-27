import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        ...defaultTheme.screens,
        // wide viewports that aren't tall enough for the full pinned scrapbook:
        // `short` tightens the type, `shorter` also sheds the decorative notes
        short: { raw: "(min-width: 1280px) and (max-height: 960px)" },
        shorter: { raw: "(min-width: 1280px) and (max-height: 860px)" },
      },
      colors: {
        // "Paper stock" neutrals are CSS variables (defined in globals.css)
        // so [data-theme="dark"] flips every bg-paper/text-ink utility at once.
        ink: "rgb(var(--c-ink) / <alpha-value>)",   // marker ink / inverted cream text
        coal: "rgb(var(--c-coal) / <alpha-value>)", // dark display surface
        paper: "rgb(var(--c-paper) / <alpha-value>)", // warm cream — base paper
        kraft: "rgb(var(--c-kraft) / <alpha-value>)", // kraft board
        chalk: "rgb(var(--c-chalk) / <alpha-value>)", // fresh paper / card stock
        smoke: "rgb(var(--c-smoke) / <alpha-value>)", // muted text on paper
        slate2: "rgb(var(--c-slate2) / <alpha-value>)",
        // marker ink never flips: printed-on-tape text (yellow mustard) stays dark
        marker: "#211D19",
        coral: "#E4572E",      // primary accent — cut paper
        "coral-deep": "#C7431F",
        "coral-ink": "rgb(var(--c-coral-ink) / <alpha-value>)", // text-safe coral (AA)
        mustard: "#F5B841",    // highlighter yellow
        teal: "rgb(var(--c-teal) / <alpha-value>)", // tape teal (brightens in dark)
        berry: "#C22460",      // berry ink
        sky: "#4D7CFE",        // stamp blue
        line: "rgb(var(--c-line))",
        "line-dark": "rgb(var(--c-line-dark))",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        hand: ["var(--font-hand)", "cursive"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        sticker: ["var(--font-sticker)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        // shadows tint with the theme: warm ink in light, deep black in dark
        card: "0 18px 44px rgb(var(--c-shadow) / var(--c-shadow-a))",
        "card-light": "0 12px 30px rgb(var(--c-shadow) / calc(var(--c-shadow-a) - 0.1))",
        sticker: "0 3px 0 rgb(var(--c-shadow) / var(--c-shadow-hard))",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        bob: {
          "0%, 100%": { transform: "translateY(0) rotate(var(--r, 0deg))" },
          "50%": { transform: "translateY(-12px) rotate(calc(var(--r, 0deg) + 2deg))" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        bob: "bob var(--dur, 7s) ease-in-out var(--delay, 0s) infinite",
        floaty: "floaty 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
