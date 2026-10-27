"use client";

import { useEffect, useRef } from "react";
import { Doodle } from "../collage/CollageKit";

/** Papers a ransom-note letter can be cut from. */
const PAPERS = [
  { bg: "#F5B841", fg: "#211D19" }, // mustard
  { bg: "#0E7C7B", fg: "#FFFDF7" }, // teal
  { bg: "#E4572E", fg: "#FFFDF7" }, // coral
  { bg: "#C22460", fg: "#FFFDF7" }, // berry
];
const CHALK = { bg: "#FFFDF7", fg: "#211D19" };

/** Deterministic 0..1 noise from an integer — keeps every letter's tilt,
 * paper and jitter identical between renders and between server/client. */
function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

type Props = {
  /** One string per rendered line, e.g. ["REAL SYSTEMS.", "REAL USERS.", ...] */
  lines: string[];
  /** 0-based line index to wrap in the hand-drawn circle doodle. */
  circleLine?: number;
  className?: string;
};

/**
 * "Cut-paper ransom" headline — every glyph is its own little paper scrap:
 * individually tilted, occasionally cut from colored stock, glued onto the
 * page. Sweeping the cursor over the letters ruffles them like a breeze
 * over loose scraps (transform/opacity writes only, no re-renders).
 */
export default function CutoutHeadline({ lines, circleLine, className }: Props) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const tileRefs = useRef<HTMLSpanElement[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Static cut-paper look under reduced motion — no pointer tracking at all.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tiles = tileRefs.current;
    // Cached letter centers (relative to the headline box) so the pointer
    // handler never reads layout per frame.
    let centers: { x: number; y: number; rot: number }[] = [];

    const measure = () => {
      const box = root.getBoundingClientRect();
      centers = tiles.map((t) => {
        const b = t.getBoundingClientRect();
        return {
          x: b.left - box.left + b.width / 2,
          y: b.top - box.top + b.height / 2,
          rot: Number(t.dataset.rot ?? 0),
        };
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    // Web fonts change glyph metrics after first paint — remeasure once ready.
    document.fonts?.ready.then(measure).catch(() => {});

    const RADIUS = 130;
    let raf = 0;
    let px = -9999;
    let py = -9999;

    const apply = () => {
      raf = 0;
      for (let i = 0; i < centers.length; i++) {
        const t = tiles[i];
        if (!t) continue;
        const c = centers[i];
        const dx = c.x - px;
        const dy = c.y - py;
        const d = Math.hypot(dx, dy);
        if (d > RADIUS) {
          if (t.dataset.lit === "1") {
            t.dataset.lit = "0";
            t.style.transform = `rotate(${c.rot}deg)`;
            t.style.boxShadow = "";
          }
          continue;
        }
        const s = 1 - d / RADIUS; // 0 at edge → 1 at the cursor
        const nx = d > 0.01 ? dx / d : 0;
        const ny = d > 0.01 ? dy / d : 0;
        const push = 7 * s;
        // Each letter always wobbles the same way as the breeze passes.
        const wobble = (seeded(i + 41) - 0.5) * 18 * s;
        t.dataset.lit = "1";
        t.style.transform =
          `translate(${(nx * push).toFixed(2)}px, ${(ny * push - 3 * s).toFixed(2)}px) ` +
          `rotate(${(c.rot + wobble).toFixed(2)}deg) scale(${(1 + 0.09 * s).toFixed(3)})`;
        t.style.boxShadow =
          `0 ${(2 + 9 * s).toFixed(1)}px ${(6 + 16 * s).toFixed(1)}px rgba(33,29,25,${(0.16 + 0.18 * s).toFixed(2)})`;
      }
    };

    const onMove = (e: PointerEvent) => {
      const box = root.getBoundingClientRect();
      px = e.clientX - box.left;
      py = e.clientY - box.top;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      px = -9999;
      py = -9999;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointercancel", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointercancel", onLeave);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Precompute per-letter scraps (deterministic) so render is pure and each
  // ref callback can close over its own stable index.
  let base = 0;
  const tokens = lines.map((line) =>
    Array.from(line).map((ch) => {
      const gi = base++;
      if (ch === " ") return { ch, gi, space: true as const };
      const paper =
        seeded(gi) < 0.26
          ? PAPERS[Math.floor(seeded(gi + 99) * PAPERS.length)]
          : CHALK;
      const rot = (seeded(gi + 7) * 6 - 3).toFixed(2);
      const radius = (2 + seeded(gi + 13) * 4).toFixed(1);
      return { ch, gi, space: false as const, paper, rot, radius };
    }),
  );

  return (
    <h1
      ref={rootRef}
      aria-label={lines.join(" ")}
      className={className}
    >
      <span aria-hidden="true" className="block">
        {tokens.map((lineTokens, li) => {
          const content = (
            <span className="inline-block whitespace-nowrap">
              {lineTokens.map((t) =>
                t.space ? (
                  <span key={t.gi} className="inline-block w-[0.3em]" />
                ) : (
                  <span
                    key={t.gi}
                    ref={(el) => {
                      if (el) tileRefs.current[t.gi] = el;
                    }}
                    data-rot={t.rot}
                    className="cutout-tile"
                    style={{
                      backgroundColor: t.paper.bg,
                      color: t.paper.fg,
                      borderRadius: `${t.radius}px`,
                      transform: `rotate(${t.rot}deg)`,
                      animationDelay: `${t.gi * 14}ms`,
                    }}
                  >
                    {t.ch}
                  </span>
                ),
              )}
            </span>
          );
          if (li !== circleLine) return <span key={li} className="block">{content}</span>;
          return (
            <span key={li} className="block">
              <span className="relative inline-block">
                {content}
                <span className="pointer-events-none absolute -bottom-2 -left-4 -right-4 -top-3 text-coral">
                  <Doodle kind="circle" stretch strokeWidth={2.6} className="h-full w-full" />
                </span>
              </span>
            </span>
          );
        })}
      </span>
    </h1>
  );
}
