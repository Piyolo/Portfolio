"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { workSlugs, accentBySlug } from "@/lib/work";
import { scrollToElement } from "@/lib/scroll";
import { TornEdge } from "../collage/CollageKit";
import { ArrowDown, ArrowUp } from "lucide-react";
import IndexRail from "./IndexRail";
import Spread from "./Spread";

/**
 * The scrapbook: seven full-height vertical spreads, one per project.
 *
 * The page scrolls straight down — no pinning, no horizontal conveyor, no
 * scroll-jacking. A sticky index rail on the right keeps track of where you
 * are and lets you jump between spreads.
 */
export default function Scrapbook() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const articles = section.querySelectorAll<HTMLElement>("article[data-index]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.index));
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    articles.forEach((a) => observer.observe(a));
    return () => observer.disconnect();
  }, []);

  const jump = (index: number) => {
    const clamped = Math.max(0, Math.min(workSlugs.length - 1, index));
    scrollToElement(document.getElementById(`spread-${workSlugs[clamped]}`), {
      smooth: !reduced,
      offset: -90,
    });
  };

  const accent = accentBySlug[workSlugs[active]];

  return (
    <section id="work" ref={sectionRef} className="relative bg-paper/90">
      <TornEdge fill="rgb(var(--c-paper))" className="-top-6 h-6 w-full" />

      {/* header rail */}
      <div className="relative flex items-center justify-between px-6 pt-20 lg:px-10">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.35em] text-ink/70">
          The scrapbook — seven builds, one by one
        </p>
        <span
          className="hidden font-hand text-xl text-ink/60 sm:inline"
          style={{ transform: "rotate(-2deg)" }}
        >
          scroll down
        </span>
      </div>

      <div className="relative mt-6 px-6 lg:pl-10 lg:pr-[170px]">
        {workSlugs.map((slug, i) => (
          <Spread key={slug} slug={slug} index={i} flipped={i % 2 === 1} />
        ))}
      </div>

      {/* the desktop index rail */}
      <IndexRail slugs={workSlugs} activeIndex={active} onJump={jump} />

      {/* the mobile rail — a slim dot column plus two arrow buttons */}
      <div className="pointer-events-none fixed right-2 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 md:flex lg:hidden">
        {workSlugs.map((slug, i) => (
          <button
            key={slug}
            type="button"
            onClick={() => jump(i)}
            aria-label={`Go to ${slug}`}
            aria-current={i === active ? "true" : undefined}
            className="pointer-events-auto h-2.5 w-2.5 rounded-full transition-all"
            style={{
              backgroundColor: i === active ? accent : "rgba(33,29,25,0.2)",
              transform: i === active ? "scale(1.4)" : undefined,
            }}
          />
        ))}
      </div>

      <div className="pointer-events-none fixed bottom-5 right-4 z-30 flex flex-col gap-2 md:hidden">
        <button
          type="button"
          onClick={() => jump(active - 1)}
          disabled={active === 0}
          aria-label="Previous project"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-chalk text-ink shadow-sticker disabled:opacity-30"
        >
          <ArrowUp size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => jump(active + 1)}
          disabled={active === workSlugs.length - 1}
          aria-label="Next project"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-chalk text-ink shadow-sticker disabled:opacity-30"
        >
          <ArrowDown size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
