"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { skillStickers } from "@/lib/data";
import { magnetPull } from "@/lib/magnet";
import Eyebrow from "../Eyebrow";
import Reveal from "../Reveal";
import { Doodle, TornEdge } from "../collage/CollageKit";
import { ROUTES } from "@/lib/routes";

/**
 * Real, full-colour brand marks (downloaded once into /public/logos and
 * rasterised to transparent PNGs so the static export stays self-contained).
 * Sources: Devicon (MIT repo), Simple Icons (OpenCode).
 * All marks remain trademarks of their respective owners and are used here
 * only to identify the technologies.
 */
const LOGO: Record<string, string> = {
  Flutter: "/logos/flutter.png",
  TypeScript: "/logos/typescript.png",
  JavaScript: "/logos/javascript.png",
  React: "/logos/react.png",
  "Tailwind CSS": "/logos/tailwindcss.png",
  PostgreSQL: "/logos/postgresql.png",
  Git: "/logos/git.png",
  OpenCode: "/logos/opencode.png",
  Qoder: "/logos/qoder.png",
  n8n: "/logos/n8n.png",
  "TensorFlow Lite": "/logos/tensorflow.png",
};

type Placement = { x: number; y: number; rot: number };
type Centre = { x: number; y: number };

/** Jittered-cell scatter — the board is partitioned into a loose grid and each
    sticker lands in one random cell with % jitter. Fresh every visit, but
    legible on load (no pile-ups). Computed client-side only, so SSR never
    fights the layout (no hydration mismatch). */
function scatter(count: number): Placement[] {
  const w = window.innerWidth;
  const cols = w < 640 ? 2 : 3;
  const rows = Math.ceil(count / cols);
  const cells = Array.from({ length: count }, (_, i) => ({
    c: i % cols,
    r: Math.floor(i / cols),
  }));
  const shuffled = [...cells].sort(() => Math.random() - 0.5);
  return shuffled.map(({ c, r }) => ({
    x: ((c + 0.1 + Math.random() * 0.4) / cols) * 100,
    y: ((r + 0.14 + Math.random() * 0.4) / rows) * 100,
    rot: Math.random() * 14 - 7,
  }));
}

function clampToBoard(
  board: HTMLElement | null,
  placements: Placement[],
): Placement[] {
  if (!board) return placements;
  const bw = board.clientWidth;
  const bh = board.clientHeight;
  const stickers = board.querySelectorAll<HTMLElement>(":scope > div");
  return placements.map((p, i) => {
    const el = stickers[i];
    if (!el) return p;
    const w = el.offsetWidth || 0;
    const h = el.offsetHeight || 0;
    // Stickers sit at up to ±7deg, so reserve extra room for rotation overhang.
    const pad = Math.max(w, h) * 0.14 + 10;
    const maxXpc = Math.max(2, ((bw - w - pad) / bw) * 100);
    const maxYpc = Math.max(2, ((bh - h - pad) / bh) * 100);
    return { ...p, x: Math.min(p.x, maxXpc), y: Math.min(p.y, maxYpc) };
  });
}

function SkillSticker({
  label,
  index,
  placed,
  boardRef,
  registerNode,
  draggingRef,
  onDragEnd,
}: {
  label: string;
  index: number;
  placed: Placement;
  boardRef: React.RefObject<HTMLDivElement | null>;
  registerNode: (index: number, el: HTMLDivElement | null) => void;
  draggingRef: React.MutableRefObject<boolean>;
  onDragEnd: () => void;
}) {
  const reduced = useReducedMotion();
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  // The outer wrapper is a plain div: the board's rAF loop owns its transform
  // (magnet + rotation). The inner motion.div owns dragging and the entrance
  // spring, so the two never fight over the same style property.
  return (
    <div
      ref={(el) => registerNode(index, el)}
      className="absolute cursor-grab touch-none select-none active:cursor-grabbing"
      style={{
        left: `${placed.x}%`,
        top: `${placed.y}%`,
        zIndex: dragging ? 60 : hovered ? 40 : 10,
        willChange: "transform",
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <motion.div
        drag
        dragConstraints={boardRef}
        dragMomentum={false}
        dragElastic={0.15}
        onDragStart={() => {
          draggingRef.current = true;
          setDragging(true);
        }}
        onDragEnd={() => {
          draggingRef.current = false;
          setDragging(false);
          onDragEnd();
        }}
        whileHover={{ scale: 1.04 }}
        whileDrag={{ scale: 1.1, rotate: 0 }}
        initial={reduced ? false : { opacity: 0, scale: 0.5, rotate: placed.rot + 10 }}
        animate={{ opacity: 1, scale: 1, rotate: placed.rot }}
        transition={
          reduced
            ? { duration: 0 }
            : {
                opacity: { duration: 0.25, delay: 0.05 + index * 0.035 },
                rotate: { type: "spring", stiffness: 260, damping: 18 },
                scale: { type: "spring", stiffness: 260, damping: 18 },
              }
        }
      >
        {/* die-cut vinyl sticker: brand mark on top, chunky lowercase label
            below, all printed on a glossy white chip. Its own composited
            layer keeps the shadow from being re-rasterised every magnet frame. */}
        <div
          className={`vinyl-chip sticker-surface flex flex-col items-center gap-1.5 ${
            dragging ? "vinyl-lift" : ""
          }`}
        >
          <Image
            src={LOGO[label]}
            alt=""
            aria-hidden="true"
            width={200}
            height={200}
            draggable={false}
            className="h-16 w-16 object-contain sm:h-20 sm:w-20"
          />
          <span className="font-sticker text-[21px] font-extrabold lowercase leading-none tracking-tight text-[#211D19] sm:text-[25px]">
            {label}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

export default function SkillsBoard() {
  const boardRef = useRef<HTMLDivElement>(null);
  const [placements, setPlacements] = useState<Placement[] | null>(null);
  const reduced = useReducedMotion();

  const nodesRef = useRef<(HTMLDivElement | null)[]>([]);
  const registerNode = useCallback((index: number, el: HTMLDivElement | null) => {
    nodesRef.current[index] = el;
  }, []);

  // Board-local centre of each sticker, measured once the layout settles.
  const centresRef = useRef<(Centre | null)[]>([]);
  const draggingRef = useRef(false);

  useEffect(() => {
    setPlacements(scatter(skillStickers.length));
  }, []);

  // after the stickers first paint, measure their real widths and pull any
  // that overhang the board's right/bottom edge back inside
  const didClamp = useRef(false);
  useEffect(() => {
    if (!placements || didClamp.current) return;
    didClamp.current = true;
    const id = requestAnimationFrame(() => {
      setPlacements((prev) =>
        prev === null ? prev : clampToBoard(boardRef.current, prev),
      );
    });
    return () => cancelAnimationFrame(id);
  }, [placements]);

  // offsetLeft/Top/Width/Height are layout values, so the entrance spring and
  // the magnet transform can't pollute the measurement.
  const measureCentres = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const stickers = board.querySelectorAll<HTMLElement>(":scope > div");
    centresRef.current = Array.from(stickers).map((el) => ({
      x: el.offsetLeft + el.offsetWidth / 2,
      y: el.offsetTop + el.offsetHeight / 2,
    }));
  }, []);

  useEffect(() => {
    if (!placements) return;
    const id = requestAnimationFrame(measureCentres);
    return () => cancelAnimationFrame(id);
  }, [placements, measureCentres]);

  // The magnet loop. One rAF, one style write per sticker, zero layout reads
  // while the cursor moves — the board rect is cached and only re-read on
  // scroll or resize. The loop parks itself as soon as every sticker settles.
  useEffect(() => {
    if (reduced) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const board = boardRef.current;
    if (!board) return;

    let raf = 0;
    let rect = board.getBoundingClientRect();
    let px = -9999;
    let py = -9999;
    const current = skillStickers.map(() => ({ x: 0, y: 0, r: 0 }));

    const tick = () => {
      raf = 0;
      let moving = false;
      for (let i = 0; i < nodesRef.current.length; i++) {
        const el = nodesRef.current[i];
        if (!el) continue;
        const centre = centresRef.current[i];
        const cur = current[i];
        let tx = 0;
        let ty = 0;
        let tr = 0;
        if (centre && !draggingRef.current) {
          const pull = magnetPull(centre, { x: px - rect.left, y: py - rect.top });
          tx = pull.dx;
          ty = pull.dy;
          tr = pull.rotation;
        }
        cur.x += (tx - cur.x) * 0.18;
        cur.y += (ty - cur.y) * 0.18;
        cur.r += (tr - cur.r) * 0.18;
        if (
          Math.abs(tx - cur.x) > 0.02 ||
          Math.abs(ty - cur.y) > 0.02 ||
          Math.abs(tr - cur.r) > 0.02
        ) {
          moving = true;
        } else {
          cur.x = tx;
          cur.y = ty;
          cur.r = tr;
        }
        el.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0) rotate(${cur.r.toFixed(2)}deg)`;
      }
      if (moving) raf = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      schedule();
    };
    const onLeave = () => {
      px = -9999;
      py = -9999;
      schedule();
    };
    const onScroll = () => {
      rect = board.getBoundingClientRect();
      schedule();
    };
    const onResize = () => {
      rect = board.getBoundingClientRect();
      measureCentres();
      schedule();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, placements, measureCentres]);

  return (
    <section id="skills" className="relative bg-kraft/90 px-6 py-24 lg:px-10">
      <TornEdge fill="rgb(var(--c-kraft))" className="-top-6 h-6 w-full" />
      <div className="dot-grid-faint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="Skills"
            title="The stack I reach for."
            mark="reach for."
            accent="#C22460"
          />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="-rotate-1 flex items-center gap-3 pt-6">
            <p className="font-hand text-2xl leading-none text-ink/55">
              psst — drag the stickers around, or just hover near them
            </p>
            <Doodle kind="arrow" className="h-7 w-6 rotate-[130deg] text-coral" strokeWidth={2.2} />
          </div>
        </Reveal>

        {/* the board — a dark display panel the vinyl stickers sit on,
            like a sticker-covered laptop lid */}
        <div
          ref={boardRef}
          className="relative mt-10 min-h-[980px] rounded-[2rem] bg-coal p-6 shadow-card sm:min-h-[760px] lg:min-h-[700px]"
        >
          <div className="dot-grid-dark pointer-events-none absolute inset-0 rounded-[2rem]" />
          {placements?.map((placement, i) => (
            <SkillSticker
              key={skillStickers[i]}
              label={skillStickers[i]}
              index={i}
              placed={placement}
              boardRef={boardRef}
              registerNode={registerNode}
              draggingRef={draggingRef}
              onDragEnd={measureCentres}
            />
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="font-hand text-2xl text-ink/60">want to see them in action? ↓</span>
            <Link
              href={ROUTES.work}
              className="inline-block rotate-1 border-2 border-ink bg-chalk px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-ink shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-mustard hover:text-marker"
            >
              see the scrapbook
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
