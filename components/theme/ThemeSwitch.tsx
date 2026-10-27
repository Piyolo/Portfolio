"use client";

import { useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "./ThemeProvider";

/* Structural View Transitions typings aren't in every TS dom lib yet. */
type ViewTransitionHandle = { ready: Promise<void> };
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionHandle;
};

/**
 * Scrapbook light/dark switch for the far right of the top bar.
 *
 * Clicking it runs the theme swap inside a View Transition and expands the
 * new page out of the button as a growing circle — the theme appears to be
 * "pulsed" across the site from the switch itself. Reduced-motion (or any
 * browser without the API) falls back to an instant swap.
 */
export default function ThemeSwitch({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const btnRef = useRef<HTMLButtonElement>(null);
  const isDark = theme === "dark";

  const toggle = () => {
    const next: Theme = isDark ? "light" : "dark";
    const el = btnRef.current;
    const doc = document as ViewTransitionDocument;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!el || reduced || typeof doc.startViewTransition !== "function") {
      setTheme(next);
      return;
    }

    // Center of the pulse: the switch itself.
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => setTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
          ],
          {
            duration: 700,
            easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {
        /* transition aborted (e.g. tab hidden) — the swap already happened */
      });
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`group relative flex h-[38px] w-[63px] shrink-0 -rotate-1 items-center rounded-full border-[2.5px] border-ink bg-chalk p-[3px] shadow-sticker transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${className}`}
    >
      {/* the sliding "time of day" chip */}
      <span
        aria-hidden="true"
        className={`absolute top-[3px] h-[26px] w-[26px] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          isDark ? "translate-x-[26px] bg-teal" : "translate-x-0 bg-mustard"
        }`}
      />
      <span
        aria-hidden="true"
        className={`relative z-10 flex h-[26px] w-[26px] items-center justify-center transition-colors duration-300 ${
          isDark ? "text-ink/35" : "text-ink"
        }`}
      >
        <Sun size={14} strokeWidth={2.6} />
      </span>
      <span
        aria-hidden="true"
        className={`relative z-10 flex h-[26px] w-[26px] items-center justify-center transition-colors duration-300 ${
          isDark ? "text-[#FFFDF7]" : "text-ink/35"
        }`}
      >
        <Moon size={13} strokeWidth={2.6} />
      </span>
      {/* hand-lettered caption that swaps with the theme */}
      <span className="sr-only">{isDark ? "dark mode" : "light mode"}</span>
    </button>
  );
}
