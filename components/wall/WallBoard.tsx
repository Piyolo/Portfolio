"use client";

/* =====================================================================
   Freedom Wall — the board. Cards sit at persisted % coordinates on a
   cork board; anyone can grab any card and rearrange it (pointer drag
   with the skills-sticker grab-lift feel), and each drop PATCHes the
   new position so the arrangement is shared by everyone. Overlap is
   allowed — it's a real wall, not a grid. No magnet physics here.

   The board measures safe bounds (half a card in from each edge) so a
   note can never be dropped where it would hang off and get clipped;
   bounds are re-measured on resize, and the API clamps server-side too.
   ===================================================================== */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cardDate, type WallCard } from "@/lib/wall/card";
import { renderDoc, setupCanvas } from "@/lib/wall/strokes";
import { Pin } from "../collage/CollageKit";

/** Layout sizes the note renders at (must match the motion.div classes). */
const CARD_PX = { base: 150, sm: 176 } as const;
const EDGE_PAD = 10; // px of breathing room between a card and the board edge

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

const FALLBACK_BOUNDS: Bounds = { minX: 12, maxX: 88, minY: 13, maxY: 87 };

function clampToBounds(v: number, lo: number, hi: number): number {
  if (lo > hi) return 50;
  return Math.min(hi, Math.max(lo, v));
}

/** half-card + pad as a % of the board, per axis */
function boundsFor(boardW: number, boardH: number, cardPx: number): Bounds {
  const hx = ((cardPx / 2 + EDGE_PAD) / boardW) * 100;
  const hy = ((cardPx / 2 + EDGE_PAD) / boardH) * 100;
  return { minX: hx, maxX: 100 - hx, minY: hy, maxY: 100 - hy };
}

/* ---------------- one card ---------------- */

function WallCardView({
  card,
  bounds,
  admin,
  onMove,
  onDelete,
}: {
  card: WallCard;
  bounds: Bounds;
  admin: boolean;
  onMove: (id: string, x: number, y: number) => void;
  onDelete: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ px: 0, py: 0, x: 0, y: 0 });
  const curRef = useRef({ x: card.x, y: card.y });
  const cardRef = useRef<HTMLDivElement>(null);
  const [confirmDel, setConfirmDel] = useState(false);

  // keep the drag origin in sync with external position changes (refetch)
  useEffect(() => {
    curRef.current = { x: card.x, y: card.y };
  }, [card.x, card.y]);

  /* --- draw the stored strokes whenever layout size settles --- */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paint = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const size = cv.getBoundingClientRect().width;
    if (!size) return;
    if (!setupCanvas(cv, size)) return; // no 2D context (jsdom)
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    renderDoc(ctx, card.strokes, size);
  }, [card.strokes]);

  useLayoutEffect(() => {
    paint();
  }, [paint]);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const cv = canvasRef.current;
    if (!cv) return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(cv);
    return () => ro.disconnect();
  }, [paint]);

  /* --- drag: grab-lift, live move, persist on drop --- */

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* best-effort */
    }
    startRef.current = { px: e.clientX, py: e.clientY, x: card.x, y: card.y };
    curRef.current = { x: card.x, y: card.y };
    setDragging(true);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    const el = cardRef.current;
    const board = el?.parentElement;
    if (!el || !board) return;
    const rect = board.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const s = startRef.current;
    const nx = clampToBounds(
      s.x + ((e.clientX - s.px) / rect.width) * 100,
      bounds.minX,
      bounds.maxX,
    );
    const ny = clampToBounds(
      s.y + ((e.clientY - s.py) / rect.height) * 100,
      bounds.minY,
      bounds.maxY,
    );
    curRef.current = { x: nx, y: ny };
    el.style.left = `${nx}%`;
    el.style.top = `${ny}%`;
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* best-effort */
    }
    // hand the (clamped) final position up — the board bumps z itself
    onMove(card.id, curRef.current.x, curRef.current.y);
  }

  const left = clampToBounds(card.x, bounds.minX, bounds.maxX);
  const top = clampToBounds(card.y, bounds.minY, bounds.maxY);

  return (
    <div
      ref={cardRef}
      data-wall-card=""
      className="absolute cursor-grab touch-none select-none active:cursor-grabbing"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        zIndex: dragging ? 90 : Math.min(card.z, 80),
        willChange: "left, top",
        marginLeft: `-${CARD_PX.base / 2}px`,
        marginTop: `-${CARD_PX.base / 2}px`,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* transform is owned entirely by framer-motion (entrance + tilt +
          grab-lift) so the inline style and the animator never fight */}
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.55, rotate: card.rot - 10 }}
        animate={{
          opacity: 1,
          scale: dragging ? 1.07 : 1,
          rotate: dragging ? 0 : card.rot,
        }}
        transition={
          reduced
            ? { duration: 0 }
            : { type: "spring", stiffness: 300, damping: 19 }
        }
        className={`sticky-note relative h-[150px] w-[150px] sm:h-[176px] sm:w-[176px] ${
          dragging ? "sticky-lift" : ""
        }`}
        style={{ "--note-paper": card.paper, "--note-rot": `${card.rot}deg` } as React.CSSProperties}
      >
        <div className="sticky-grain" aria-hidden="true" />
        <canvas
          ref={canvasRef}
          aria-label={`a drawing left on the wall on ${cardDate(card.createdAt)}`}
          role="img"
          className="absolute inset-0 z-[2] h-full w-full"
        />
        <span
          className="absolute bottom-1.5 left-2 z-[3] font-mono text-[8px] uppercase tracking-[0.18em] text-ink/45"
          aria-hidden="true"
        >
          {cardDate(card.createdAt)}
        </span>

        {admin && (
          <button
            type="button"
            aria-label={confirmDel ? "click again to delete" : "delete this card"}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              if (confirmDel) {
                onDelete(card.id);
              } else {
                setConfirmDel(true);
                window.setTimeout(() => setConfirmDel(false), 3000);
              }
            }}
            className={`absolute -right-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-chalk bg-ink text-chalk shadow-card transition-all hover:scale-110 hover:bg-coral ${
              confirmDel ? "anim-pulse bg-coral" : ""
            }`}
          >
            <X size={12} aria-hidden="true" />
          </button>
        )}
      </motion.div>
    </div>
  );
}

/* ---------------- the board ---------------- */

export default function WallBoard({
  cards,
  admin,
  loading,
  onMove,
  onDelete,
}: {
  cards: WallCard[];
  admin: boolean;
  loading: boolean;
  /** receives the clamped drop position; the board computes the z-bump */
  onMove: (id: string, x: number, y: number, z: number) => void;
  onDelete: (id: string) => void;
}) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState<Bounds>(FALLBACK_BOUNDS);

  // measure how far a card may travel before it would clip an edge
  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const measure = () => {
      const rect = board.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cardPx =
        typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches
          ? CARD_PX.sm
          : CARD_PX.base;
      setBounds(boundsFor(rect.width, rect.height, cardPx));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(board);
    return () => ro.disconnect();
  }, []);

  const handleMove = useCallback(
    (id: string, x: number, y: number) => {
      // every drop bumps the card to the front of the wall — persisted
      const z = cards.reduce((m, c) => Math.max(m, c.z), 9) + 1;
      onMove(id, x, y, z);
    },
    [cards, onMove],
  );

  return (
    <div className="mt-10 overflow-x-auto pb-1">
      <div
        ref={boardRef}
        aria-label="the freedom wall"
        className="cork-board relative min-h-[640px] min-w-[640px] rounded-[2rem] border-2 border-ink/15 shadow-card sm:min-h-[720px]"
      >
        <div className="dot-grid-faint pointer-events-none absolute inset-0" />
        {/* corner pins, like the board is really mounted */}
        <Pin color="#E4572E" className="left-5 top-5" />
        <Pin color="#0E7C7B" className="right-5 top-5" />
        <Pin color="#4D7CFE" className="bottom-5 left-5" />
        <Pin color="#C22460" className="bottom-5 right-5" />

        {loading && (
          <p className="absolute inset-x-0 top-1/2 text-center font-hand text-2xl text-ink/50">
            fetching the wall…
          </p>
        )}

        {!loading && cards.length === 0 && (
          /* empty state — a pinned "be the first" note */
          <div
            className="absolute left-1/2 top-1/2"
            style={{ transform: "translate(-50%, -50%) rotate(-2deg)" }}
          >
            <Pin color="#F5B841" className="left-1/2 top-0" />
            <div
              className="sticky-note flex h-[176px] w-[176px] items-center justify-center px-4 text-center sm:h-[196px] sm:w-[196px]"
              style={{ "--note-paper": "#F5B841" } as React.CSSProperties}
            >
              <div className="sticky-grain" aria-hidden="true" />
              <p className="relative z-[2] font-hand text-xl leading-snug text-[#211D19]">
                be the first — draw a note up there and stick it here
              </p>
            </div>
          </div>
        )}

        {!loading &&
          cards.map((card) => (
            <WallCardView
              key={card.id}
              card={card}
              bounds={bounds}
              admin={admin}
              onMove={handleMove}
              onDelete={onDelete}
            />
          ))}
      </div>
    </div>
  );
}
