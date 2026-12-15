"use client";

import { accentBySlug, scrapBySlug, type WorkSlug } from "@/lib/work";
import { Sticker } from "../collage/CollageKit";
import { ArrowDown, ArrowUp } from "lucide-react";

/**
 * The sticky index that rides the right edge of the scrapbook: a counter,
 * the seven project names, and the up/down arrows that jump between spreads.
 */
export default function IndexRail({
  slugs,
  activeIndex,
  onJump,
}: {
  slugs: readonly WorkSlug[];
  activeIndex: number;
  onJump: (index: number) => void;
}) {
  const activeSlug = slugs[activeIndex];
  const accent = activeSlug ? accentBySlug[activeSlug] : "#E4572E";

  return (
    <aside
      aria-label="Scrapbook index"
      className="pointer-events-none absolute right-4 top-0 z-20 hidden h-full w-[170px] lg:block"
    >
      <div className="pointer-events-auto sticky top-1/2 flex -translate-y-1/2 flex-col items-end gap-4">
        <Sticker color={accent} rotate={1.5} className="px-2.5 py-1 text-[10px]">
          0{activeIndex + 1} / 0{slugs.length}
        </Sticker>

        <ul className="flex flex-col items-end gap-1.5">
          {slugs.map((slug, i) => {
            const isActive = i === activeIndex;
            return (
              <li key={slug}>
                <button
                  type="button"
                  onClick={() => onJump(i)}
                  aria-current={isActive ? "true" : undefined}
                  className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    isActive ? "font-bold" : "text-ink/45 hover:text-ink/80"
                  }`}
                  style={isActive ? { color: accent } : undefined}
                >
                  <span className="hidden xl:inline">{scrapBySlug[slug].shortTitle}</span>
                  <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onJump(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous project"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-chalk text-ink shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-mustard hover:text-marker disabled:pointer-events-none disabled:opacity-30 disabled:hover:translate-y-0"
          >
            <ArrowUp size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onJump(activeIndex + 1)}
            disabled={activeIndex === slugs.length - 1}
            aria-label="Next project"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-chalk text-ink shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-mustard hover:text-marker disabled:pointer-events-none disabled:opacity-30 disabled:hover:translate-y-0"
          >
            <ArrowDown size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
