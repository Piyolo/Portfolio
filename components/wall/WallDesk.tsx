"use client";

/* =====================================================================
   Freedom Wall — the desk. Supplies rail on the left (paper stock, four
   tools, ink swatches — all swappable mid-edit, plus native colour
   pickers for both paper and ink), the sticky-replica note with a live
   drawing canvas on the right, and Undo / Clear / "stick it" under it.

   Strokes accumulate as data (normalized points); the shared renderer
   paints them, so the wall shows exactly what the desk showed.
   ===================================================================== */

import { useCallback, useEffect, useRef, useState } from "react";
import { Brush, Highlighter, PenLine, Pencil, Trash2, Undo2 } from "lucide-react";
import {
  INKS,
  PAPERS,
  TOOLS,
  normCoord,
  renderDoc,
  renderStroke,
  setupCanvas,
  type Tool,
  type WallDoc,
  type WallPoint,
  type WallStroke,
} from "@/lib/wall/strokes";
import { WALL_LIMITS } from "@/lib/wall/validate";
import type { WallCard } from "@/lib/wall/card";
import { Tape } from "../collage/CollageKit";

const TOOL_UI: Record<Tool, { icon: typeof PenLine; label: string }> = {
  pen: { icon: PenLine, label: "pen" },
  marker: { icon: Highlighter, label: "marker" },
  pencil: { icon: Pencil, label: "pencil" },
  crayon: { icon: Brush, label: "crayon" },
};

const EMPTY: WallDoc = { v: 1, strokes: [] };

type Tone = "info" | "ok" | "err";
const TONE_CLASS: Record<Tone, string> = {
  info: "text-ink/60",
  ok: "text-teal",
  err: "text-coral-ink",
};

function totalPoints(doc: WallDoc): number {
  return doc.strokes.reduce((n, s) => n + s.points.length, 0);
}

export default function WallDesk({
  onPosted,
}: {
  onPosted: (card: WallCard) => void;
}) {
  const [doc, setDoc] = useState<WallDoc>(EMPTY);
  const [past, setPast] = useState<WallDoc[]>([]);
  const [tool, setTool] = useState<Tool>("pen");
  const [ink, setInk] = useState<string>("#211D19");
  const [paper, setPaper] = useState<string>(PAPERS[0].hex);
  const [posting, setPosting] = useState(false);
  const [msg, setMsg] = useState<{ tone: Tone; text: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const honeyRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<WallDoc>(EMPTY);
  const liveRef = useRef<WallStroke | null>(null);
  const drawingRef = useRef(false);
  const sizeRef = useRef(0);
  const rafRef = useRef(0);

  /* ---------------- painting ---------------- */

  const paint = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const size = rect.width;
    if (!size) return; // not laid out yet — the next trigger retries
    if (size !== sizeRef.current) {
      if (!setupCanvas(cv, size)) return; // no 2D context (jsdom)
      sizeRef.current = size;
    } else {
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, size, size);
    }
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    renderDoc(ctx, docRef.current, size);
    if (liveRef.current) renderStroke(ctx, liveRef.current, size);
  }, []);

  const schedulePaint = useCallback(() => {
    if (rafRef.current) return;
    const run = () => {
      rafRef.current = 0;
      paint();
    };
    rafRef.current =
      typeof requestAnimationFrame === "function"
        ? requestAnimationFrame(run)
        : (setTimeout(run, 16) as unknown as number);
  }, [paint]);

  // committed strokes repaint synchronously through the effect
  useEffect(() => {
    docRef.current = doc;
    paint();
  }, [doc, paint]);

  // CSS size can change on resize — drop the cached size and repaint
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const cv = canvasRef.current;
    if (!cv) return;
    const ro = new ResizeObserver(() => {
      sizeRef.current = 0;
      paint();
    });
    ro.observe(cv);
    return () => ro.disconnect();
  }, [paint]);

  useEffect(
    () => () => {
      if (rafRef.current && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafRef.current);
      }
    },
    [],
  );

  /* ---------------- pointer drawing ---------------- */

  function ptFrom(e: React.PointerEvent<HTMLCanvasElement>): WallPoint {
    const rect = e.currentTarget.getBoundingClientRect();
    const w = rect.width || 1;
    const p: WallPoint = {
      x: normCoord((e.clientX - rect.left) / w),
      y: normCoord((e.clientY - rect.top) / w),
    };
    if (e.pointerType === "pen" && e.pressure > 0) p.p = e.pressure;
    return p;
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (posting) return;
    if (docRef.current.strokes.length >= WALL_LIMITS.maxStrokes) {
      setMsg({ tone: "err", text: "this note is full — stick it first!" });
      return;
    }
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
    drawingRef.current = true;
    liveRef.current = { tool, color: ink, points: [ptFrom(e)] };
    schedulePaint();
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const live = liveRef.current;
    if (!drawingRef.current || !live) return;
    const pt = ptFrom(e);
    const last = live.points[live.points.length - 1];
    const w = e.currentTarget.getBoundingClientRect().width || 1;
    if (Math.hypot((pt.x - last.x) * w, (pt.y - last.y) * w) < 1.5) return;
    if (totalPoints(docRef.current) + live.points.length >= WALL_LIMITS.maxPoints) {
      return; // server cap — stop sampling, keep the ink drawn so far
    }
    live.points.push(pt);
    schedulePaint();
  }

  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* best-effort */
    }
    const live = liveRef.current;
    liveRef.current = null;
    if (!live || !live.points.length) {
      schedulePaint();
      return;
    }
    setPast((p) => [...p.slice(-49), docRef.current]);
    setDoc((d) => ({ v: 1, strokes: [...d.strokes, live] }));
  }

  /* ---------------- history ---------------- */

  function undo() {
    if (!past.length) return;
    setDoc(past[past.length - 1]);
    setPast(past.slice(0, -1));
    setMsg(null);
  }

  function clear() {
    if (!doc.strokes.length) return;
    setPast([...past, doc]);
    setDoc(EMPTY);
    setMsg({ tone: "info", text: "cleared — undo brings it all back" });
  }

  /* ---------------- stick it ---------------- */

  async function stick() {
    if (posting) return;
    if (!doc.strokes.length) {
      setMsg({ tone: "info", text: "draw something first ✏️" });
      return;
    }
    setPosting(true);
    setMsg({ tone: "info", text: "sticking it…" });
    const honey = honeyRef.current?.value ?? "";
    try {
      const res = await fetch("/api/wall", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ paper, doc, hp: honey }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        card?: WallCard;
        error?: string;
      };
      if (!res.ok || !data.card) {
        throw new Error(data.error ?? "request failed");
      }
      onPosted(data.card);
      setDoc(EMPTY);
      setPast([]);
      if (honeyRef.current) honeyRef.current.value = "";
      setMsg({ tone: "ok", text: "stuck! go arrange it on the wall ↓" });
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : "";
      setMsg({
        tone: "err",
        text: `couldn't stick it${detail} — your drawing is safe, try again`,
      });
    } finally {
      setPosting(false);
    }
  }

  /* ---------------- render ---------------- */

  const hasInk = doc.strokes.length > 0;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
      {/* ---- supplies rail (left) ---- */}
      <div className="lg:col-span-4">
        <div
          className="relative border-2 border-ink/15 bg-chalk p-5 shadow-card sm:p-6"
          style={{ transform: "rotate(-0.7deg)" }}
        >
          <Tape color="#0E7C7B" pattern="stripes" rotate={-7} className="-top-4 left-8" centered={false} />

          {/* paper stock */}
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55">
            paper
          </p>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {PAPERS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-label={`paper: ${p.id}`}
                aria-pressed={paper === p.hex}
                onClick={() => setPaper(p.hex)}
                className={`h-8 w-8 border-2 transition-all ${
                  paper === p.hex
                    ? "-translate-y-0.5 border-ink shadow-sticker"
                    : "border-ink/15 hover:border-ink/50"
                }`}
                style={{ backgroundColor: p.hex }}
              />
            ))}
            <label
              className="relative h-8 w-8 cursor-pointer border-2 border-dashed border-ink/40 hover:border-ink"
              title="custom paper colour"
            >
              <input
                type="color"
                value={paper}
                onChange={(e) => setPaper(e.target.value)}
                aria-label="custom paper colour"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-sm text-ink/60">
                +
              </span>
            </label>
          </div>

          {/* tools */}
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55">
            tool
          </p>
          <div className="mb-6 grid grid-cols-4 gap-2">
            {TOOLS.map((t) => {
              const { icon: Icon, label } = TOOL_UI[t];
              const active = tool === t;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTool(t)}
                  className={`flex flex-col items-center gap-1 border-2 py-2 transition-all ${
                    active
                      ? "-translate-y-0.5 border-ink bg-ink text-chalk shadow-sticker"
                      : "border-ink/15 text-ink/70 hover:-translate-y-0.5 hover:border-ink/50"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span className="font-mono text-[8px] uppercase tracking-widest">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ink */}
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-ink/55">
            ink
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {INKS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`ink: ${c}`}
                aria-pressed={ink === c}
                onClick={() => setInk(c)}
                className={`h-8 w-8 rounded-full border-2 transition-all ${
                  ink === c
                    ? "-translate-y-0.5 border-ink shadow-sticker"
                    : "border-ink/15 hover:border-ink/50"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <label
              className="relative h-8 w-8 cursor-pointer rounded-full border-2 border-dashed border-ink/40 hover:border-ink"
              title="custom ink colour"
            >
              <input
                type="color"
                value={ink}
                onChange={(e) => setInk(e.target.value)}
                aria-label="custom ink colour"
                className="absolute inset-0 h-full w-full cursor-pointer rounded-full opacity-0"
              />
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-sm text-ink/60">
                +
              </span>
            </label>
          </div>

          <p className="mt-5 font-hand text-lg leading-snug text-ink/50">
            swap paper, tool or colour any time — it only affects your next stroke
          </p>
        </div>
      </div>

      {/* ---- the note (right) ---- */}
      <div className="flex flex-col items-center lg:col-span-8">
        <div className="w-full max-w-[440px]">
          <div
            className="sticky-note relative aspect-square w-full touch-none select-none"
            style={{ "--note-paper": paper } as React.CSSProperties}
          >
            <div className="sticky-grain" aria-hidden="true" />
            <canvas
              ref={canvasRef}
              aria-label="drawing note — draw your card here"
              role="img"
              className="absolute inset-0 z-[2] h-full w-full cursor-crosshair touch-none"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
            {/* tape corners hold the working note to the desk */}
            <Tape color="#C22460" pattern="dots" rotate={-38} className="-top-3 -left-4 z-30" centered={false} />
            <Tape color="#F5B841" pattern="plain" rotate={36} className="-top-3 -right-4 z-30" centered={false} />
          </div>

          {/* honeypot — invisible to people, irresistible to bots */}
          <input
            ref={honeyRef}
            type="text"
            name="wall-website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
          />

          {/* actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={undo}
              disabled={!past.length}
              className="inline-flex items-center gap-2 border-2 border-ink bg-chalk px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-ink shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-mustard hover:text-marker disabled:pointer-events-none disabled:opacity-35"
            >
              <Undo2 size={14} aria-hidden="true" /> undo
            </button>
            <button
              type="button"
              onClick={clear}
              disabled={!hasInk}
              className="inline-flex items-center gap-2 border-2 border-ink bg-chalk px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-ink shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-mustard hover:text-marker disabled:pointer-events-none disabled:opacity-35"
            >
              <Trash2 size={14} aria-hidden="true" /> clear
            </button>
            <button
              type="button"
              onClick={stick}
              disabled={posting}
              className="inline-flex rotate-1 items-center gap-2 border-2 border-ink bg-mustard px-6 py-2.5 font-mono text-[11px] font-bold uppercase tracking-widest text-marker shadow-sticker transition-all hover:-translate-y-1 disabled:translate-y-0 disabled:opacity-60"
            >
              {posting ? "sticking…" : "stick it on the wall"}
            </button>
          </div>

          <p
            role="status"
            aria-live="polite"
            className={`mt-3 min-h-8 font-hand text-xl leading-snug ${msg ? TONE_CLASS[msg.tone] : "text-ink/45"}`}
          >
            {msg?.text ?? "draw your note, then stick it — no typing allowed"}
          </p>
        </div>
      </div>
    </div>
  );
}
