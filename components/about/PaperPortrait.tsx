"use client";

import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { buildShards } from "@/lib/paperShards";

const W = 1200;
const H = 1600;
const SRC = "/photos/portrait-cut.jpg";

/* Flight is measured in viewBox units, so it scales with the portrait. A
   shard travels roughly one cell away from the cursor — far enough to read
   as a real piece of paper leaving the collage rather than a nudge. */
const FLY_MIN = 250;
const FLY_MAX = 400;
/* Each extra turn away from the direct escape line costs score, so a shard
   only slides sideways when the edge of the frame would otherwise stop it. */
const FLY_TURN_PENALTY = 55;
const FLY_ROT = 26;
const EDGE = 8;
const FLIGHT_MS = 620;
const FLIGHT_JITTER_MS = 160;
const RETURN_MS = 520;
const RETURN_JITTER_MS = 120;
/* Ignore hits just after a reset so the gather does not immediately undo. */
const RESET_COOLDOWN_MS = 700;

type Shards = ReturnType<typeof buildShards>;
type Point = { x: number; y: number };

function parsePolygon(polygon: string): Point[] {
  return polygon.split(",").map((pair) => {
    const [x, y] = pair.trim().split(/\s+/);
    return { x: (parseFloat(x) / 100) * W, y: (parseFloat(y) / 100) * H };
  });
}

function contains(points: Point[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i];
    const b = points[j];
    if (
      a.y > y !== b.y > y &&
      x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x
    ) {
      inside = !inside;
    }
  }
  return inside;
}

const clampOffset = (value: number, lo: number, hi: number) =>
  lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, value));

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function StaticPortrait({ shards }: { shards: Shards }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="A collage portrait cut into torn paper shards"
    >
      <defs>
        {shards.map((s, i) => (
          <clipPath key={i} id={`shard-${i}`}>
            <path d={s.d} />
          </clipPath>
        ))}
      </defs>
      <rect width={W} height={H} style={{ fill: "rgb(var(--c-kraft))" }} />
      <image
        href={SRC}
        width={W}
        height={H}
        opacity="0.16"
        style={{ filter: "blur(6px)" }}
      />
      {shards.map((s, i) => (
        <g key={`shard-${i}`} transform={`translate(${s.dx} ${s.dy})`}>
          <path d={s.d} transform="translate(6 8)" style={{ fill: "rgb(var(--c-ink))" }} opacity="0.22" />
          <g clipPath={`url(#shard-${i})`}>
            <image href={SRC} width={W} height={H} />
          </g>
          <path d={s.d} fill="none" stroke="#FFFDF7" strokeWidth="3" opacity="0.55" />
        </g>
      ))}
    </svg>
  );
}

export default function PaperPortrait() {
  const reduced = useReducedMotion();
  const shards = useMemo(
    () => buildShards({ cols: 6, rows: 8, width: W, height: H, seed: 7 }),
    [],
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<(HTMLDivElement | null)[]>([]);

  const geometry = useMemo(
    () =>
      shards.map((s) => {
        const points = parsePolygon(s.polygon);
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const p of points) {
          minX = Math.min(minX, p.x);
          minY = Math.min(minY, p.y);
          maxX = Math.max(maxX, p.x);
          maxY = Math.max(maxY, p.y);
        }
        return { points, minX, minY, maxX, maxY };
      }),
    [shards],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (reduced || !root) return;

    let raf = 0;
    let inView = true;
    let rect = root.getBoundingClientRect();
    let resetUntil = 0;
    const pointer = { x: 0, y: 0 };

    const pieces = shards.map(() => ({
      x: 0,
      y: 0,
      r: 0,
      fromX: 0,
      fromY: 0,
      fromR: 0,
      toX: 0,
      toY: 0,
      toR: 0,
      started: 0,
      duration: 0,
      flown: false,
    }));

    const updateRect = () => {
      rect = root.getBoundingClientRect();
    };

    const setFlownState = (i: number, flown: boolean) => {
      const node = nodesRef.current[i];
      if (!node) return;
      if (flown) {
        node.dataset.flown = "true";
        node.style.zIndex = "2";
      } else {
        delete node.dataset.flown;
        node.style.zIndex = "";
      }
    };

    const fly = (i: number, now: number) => {
      const piece = pieces[i];
      if (piece.flown) return;

      const s = shards[i];
      const g = geometry[i];
      const away = Math.atan2(s.cy + s.dy - pointer.y, s.cx + s.dx - pointer.x);
      const minX = EDGE - g.minX - s.dx;
      const maxX = W - EDGE - g.maxX - s.dx;
      const minY = EDGE - g.minY - s.dy;
      const maxY = H - EDGE - g.maxY - s.dy;

      const reach = FLY_MIN + Math.random() * (FLY_MAX - FLY_MIN);
      let bestScore = -Infinity;
      let toX = 0;
      let toY = 0;
      for (const turn of [
        0, 0.32, -0.32, 0.66, -0.66, 1, -1, 1.45, -1.45, Math.PI / 2, -Math.PI / 2,
      ]) {
        const angle = away + turn;
        const x = clampOffset(Math.cos(angle) * reach, minX, maxX);
        const y = clampOffset(Math.sin(angle) * reach, minY, maxY);
        const score = Math.hypot(x, y) - Math.abs(turn) * FLY_TURN_PENALTY;
        if (score > bestScore) {
          bestScore = score;
          toX = x;
          toY = y;
        }
      }

      piece.flown = true;
      piece.fromX = piece.x;
      piece.fromY = piece.y;
      piece.fromR = piece.r;
      piece.toX = toX;
      piece.toY = toY;
      piece.toR = (Math.random() * 2 - 1) * FLY_ROT;
      piece.started = now;
      piece.duration = FLIGHT_MS + Math.random() * FLIGHT_JITTER_MS;
      setFlownState(i, true);
    };

    const gather = (now: number) => {
      resetUntil = now + RESET_COOLDOWN_MS;
      for (let i = 0; i < pieces.length; i++) {
        const piece = pieces[i];
        if (!piece.flown && piece.duration === 0) continue;
        setFlownState(i, false);
        piece.flown = false;
        piece.fromX = piece.x;
        piece.fromY = piece.y;
        piece.fromR = piece.r;
        piece.toX = 0;
        piece.toY = 0;
        piece.toR = 0;
        piece.started = now;
        piece.duration = RETURN_MS + Math.random() * RETURN_JITTER_MS;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!inView || document.hidden) return;

      const scale = rect.width / W;
      const time = now / 1000;

      for (let i = 0; i < shards.length; i++) {
        const node = nodesRef.current[i];
        if (!node) continue;
        const piece = pieces[i];

        if (piece.duration > 0) {
          const t = Math.min(1, Math.max(0, (now - piece.started) / piece.duration));
          const eased = easeOutCubic(t);
          piece.x = piece.fromX + (piece.toX - piece.fromX) * eased;
          piece.y = piece.fromY + (piece.toY - piece.fromY) * eased;
          piece.r = piece.fromR + (piece.toR - piece.fromR) * eased;
          if (t >= 1) piece.duration = 0;
        }

        const s = shards[i];
        const phase = ((time + s.delay) / s.duration) * Math.PI * 2;
        const x = (s.dx + Math.sin(phase) * s.fx + piece.x) * scale;
        const y = (s.dy + Math.cos(phase) * s.fy + piece.y) * scale;
        node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(s.fr + piece.r).toFixed(2)}deg)`;
      }

      raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const x = ((e.clientX - rect.left) / rect.width) * W;
      const y = ((e.clientY - rect.top) / rect.height) * H;
      pointer.x = x;
      pointer.y = y;

      const now = performance.now();
      if (now < resetUntil) return;

      for (let i = 0; i < shards.length; i++) {
        if (pieces[i].flown) continue;
        const s = shards[i];
        if (contains(geometry[i].points, x - s.dx, y - s.dy)) fly(i, now);
      }
    };

    const gatherNow = () => gather(performance.now());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        gather(performance.now());
      }
    };

    const start = () => {
      if (!raf && inView && !document.hidden) {
        updateRect();
        raf = requestAnimationFrame(frame);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    };

    const observer = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
            if (inView) start();
            else {
              cancelAnimationFrame(raf);
              raf = 0;
            }
          },
          { rootMargin: "100px" },
        );

    updateRect();
    observer?.observe(root);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("click", gatherNow);
    root.addEventListener("keydown", onKeyDown);
    start();

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect);
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("click", gatherNow);
      root.removeEventListener("keydown", onKeyDown);
    };
  }, [reduced, shards, geometry]);

  if (reduced) {
    return (
      <figure className="relative w-full max-w-[420px] rotate-[1.2deg]">
        <StaticPortrait shards={shards} />
      </figure>
    );
  }

  return (
    <figure className="relative w-full max-w-[420px] rotate-[1.2deg]">
      <div
        ref={rootRef}
        className="relative aspect-[3/4] w-full cursor-pointer bg-kraft outline-none focus-visible:ring-2 focus-visible:ring-coral"
        role="img"
        tabIndex={0}
        aria-label="A collage portrait cut into torn paper shards. Move your cursor through it to send each piece flying; click or press Enter to gather them back."
        style={{ touchAction: "pan-y" }}
      >
        <div
          className="absolute inset-0 opacity-20 blur-sm"
          style={{ background: `url(${SRC}) 50% 50% / 100% 100%` }}
        />
        {shards.map((s, i) => (
          <div
            key={i}
            ref={(node) => {
              nodesRef.current[i] = node;
            }}
            data-paper-shard
            className="shard-float absolute inset-0"
            style={{
              transformOrigin: `${(s.cx / W) * 100}% ${(s.cy / H) * 100}%`,
              willChange: "transform",
            }}
          >
            <div
              className="absolute inset-0 translate-x-[1.2%] translate-y-[1.2%] bg-ink/20"
              style={{ clipPath: `polygon(${s.polygon})` }}
            />
            <div
              className="absolute inset-0"
              style={{
                clipPath: `polygon(${s.polygon})`,
                background: `url(${SRC}) 50% 50% / 100% 100%`,
              }}
            />
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path d={s.d} fill="none" stroke="#FFFDF7" strokeWidth="3" opacity="0.55" />
            </svg>
          </div>
        ))}
      </div>
    </figure>
  );
}
