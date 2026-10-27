/* =====================================================================
   Freedom Wall — stroke model + the ONE shared renderer.

   A drawing is data: { tool, color, points[] } with points normalized to
   0..1 inside the square note. The editor and every wall card render
   through renderStroke() below, so what you drew on the desk is exactly
   what appears on the wall at any size. Jitter (pencil/crayon) is seeded
   from the stroke's own contents, so a document always renders
   identically — no Math.random, ever, in rendering.
   ===================================================================== */

export const WALL_DOC_VERSION = 1 as const;

export type Tool = "pen" | "marker" | "pencil" | "crayon";

export interface WallPoint {
  /** normalized 0..1 across the note */
  x: number;
  y: number;
  /** optional pen pressure 0..1 (mouse reports none) */
  p?: number;
}

export interface WallStroke {
  tool: Tool;
  /** #rrggbb */
  color: string;
  points: WallPoint[];
}

export interface WallDoc {
  v: typeof WALL_DOC_VERSION;
  strokes: WallStroke[];
}

export const TOOLS: readonly Tool[] = ["pen", "marker", "pencil", "crayon"] as const;

/** Paper stocks offered on the desk (plus a free colour picker). */
export const PAPERS = [
  { id: "mustard", hex: "#F5B841" },
  { id: "teal", hex: "#0E7C7B" },
  { id: "coral", hex: "#E4572E" },
  { id: "berry", hex: "#C22460" },
  { id: "chalk", hex: "#FFFDF7" },
] as const;

/** Curated ink swatches offered on the desk (plus a free colour picker). */
export const INKS = [
  "#211D19",
  "#E4572E",
  "#0E7C7B",
  "#F5B841",
  "#C22460",
  "#4D7CFE",
  "#FFFDF7",
] as const;

/** Reference note size the tool weights below are tuned at. */
export const REF_SIZE = 420;

const TOOL_WEIGHT: Record<Tool, { width: number; alpha: number }> = {
  pen: { width: 2.2, alpha: 1 },
  marker: { width: 11, alpha: 0.85 },
  pencil: { width: 2.6, alpha: 0.32 },
  crayon: { width: 7.5, alpha: 0.5 },
};

/**
 * Widths ease sub-linearly with scale so a wall thumbnail (~150px) keeps
 * some line weight instead of thinning to hairlines at 0.37×.
 */
function scaledWidth(base: number, size: number): number {
  const s = size / REF_SIZE;
  return Math.max(0.6, base * (0.35 + 0.65 * s));
}

/* ---------------- deterministic jitter ---------------- */

/** FNV-1a over the stroke's own data — the seed for pencil/crayon texture. */
function strokeSeed(s: WallStroke): number {
  let h = 0x811c9dc5;
  const mix = (n: number) => {
    // fold a float into 16 bits of entropy
    let v = Math.imul(Math.round(n * 10000), 0x9e3779b1) | 0;
    h = (h ^ v) >>> 0;
    h = Math.imul(h, 0x01000193) >>> 0;
  };
  for (const p of s.points) {
    mix(p.x);
    mix(p.y);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- rendering ---------------- */

type Ctx = CanvasRenderingContext2D;

function drawDot(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function renderPen(ctx: Ctx, s: WallStroke, pts: number[][], size: number) {
  const w = scaledWidth(TOOL_WEIGHT.pen.width, size);
  const avgP =
    s.points.reduce((acc, p) => acc + (p.p ?? 0.5), 0) / Math.max(1, s.points.length);
  ctx.globalAlpha = TOOL_WEIGHT.pen.alpha;
  ctx.strokeStyle = s.color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = w * (0.78 + 0.44 * avgP);
  if (pts.length === 1) {
    ctx.fillStyle = s.color;
    drawDot(ctx, pts[0][0], pts[0][1], ctx.lineWidth / 2);
    return;
  }
  // quadratic spline through midpoints — a signature-pen smooth line
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.stroke();
}

function renderMarker(ctx: Ctx, s: WallStroke, pts: number[][], size: number) {
  const w = scaledWidth(TOOL_WEIGHT.marker.width, size);
  ctx.globalAlpha = TOOL_WEIGHT.marker.alpha;
  ctx.strokeStyle = s.color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = w;
  if (pts.length === 1) {
    ctx.fillStyle = s.color;
    drawDot(ctx, pts[0][0], pts[0][1], w / 2);
    return;
  }
  // one round-capped segment per pair: overlapping joints darken slightly,
  // like a real alcohol marker passing over itself
  for (let i = 1; i < pts.length; i++) {
    ctx.beginPath();
    ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
    ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
}

function renderPencil(ctx: Ctx, s: WallStroke, pts: number[][], size: number) {
  const w = scaledWidth(TOOL_WEIGHT.pencil.width, size);
  const rnd = mulberry32(strokeSeed(s));
  ctx.strokeStyle = s.color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = w;
  // two jittered low-alpha passes read as graphite grain, not a solid line
  for (let pass = 0; pass < 2; pass++) {
    ctx.globalAlpha = TOOL_WEIGHT.pencil.alpha * (pass === 0 ? 1 : 0.75);
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const j = w * 0.55;
      const px = x + (rnd() - 0.5) * 2 * j;
      const py = y + (rnd() - 0.5) * 2 * j;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
}

function renderCrayon(ctx: Ctx, s: WallStroke, pts: number[][], size: number) {
  const w = scaledWidth(TOOL_WEIGHT.crayon.width, size);
  const rnd = mulberry32(strokeSeed(s));
  ctx.fillStyle = s.color;
  // walk the path depositing jittered wax dabs — edges crumble like crayon
  const step = Math.max(1, Math.round(w * 0.28));
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const seg = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(seg / step));
    for (let k = 0; k < n; k++) {
      if (rnd() < 0.12) continue; // occasional gap — broken waxy texture
      const t = k / n;
      const j = w * 0.5;
      const x = x0 + (x1 - x0) * t + (rnd() - 0.5) * 2 * j;
      const y = y0 + (y1 - y0) * t + (rnd() - 0.5) * 2 * j;
      const r = w * (0.28 + rnd() * 0.3);
      ctx.globalAlpha = TOOL_WEIGHT.crayon.alpha * (0.7 + rnd() * 0.6);
      drawDot(ctx, x, y, r);
    }
  }
}

/**
 * Draw one stroke onto a canvas whose CSS size is `size` px (square).
 * The canvas transform is expected to already be DPR-scaled.
 */
export function renderStroke(ctx: Ctx, s: WallStroke, size: number): void {
  if (!s.points.length) return;
  const pts = s.points.map((p) => [p.x * size, p.y * size] as [number, number]);
  switch (s.tool) {
    case "pen":
      renderPen(ctx, s, pts, size);
      break;
    case "marker":
      renderMarker(ctx, s, pts, size);
      break;
    case "pencil":
      renderPencil(ctx, s, pts, size);
      break;
    case "crayon":
      renderCrayon(ctx, s, pts, size);
      break;
  }
  ctx.globalAlpha = 1;
}

/** Paint a whole (v:1) document onto a cleared canvas. */
export function renderDoc(ctx: Ctx, doc: WallDoc, size: number): void {
  for (const s of doc.strokes) renderStroke(ctx, s, size);
}

/**
 * Size a canvas's backing store to DPR resolution and clear it. Returns the
 * CSS-pixel size everything should be drawn in (0 if the canvas has no
 * 2D context — e.g. jsdom). CSS owns the display size; this only handles
 * the backing store and the DPR transform.
 */
export function setupCanvas(canvas: HTMLCanvasElement, cssSize: number): number {
  if (cssSize <= 0) return 0;
  const dpr = typeof devicePixelRatio === "number" && devicePixelRatio > 1 ? devicePixelRatio : 1;
  canvas.width = Math.round(cssSize * dpr);
  canvas.height = Math.round(cssSize * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return 0;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssSize, cssSize);
  return cssSize;
}

/** Round a normalized coordinate for storage (4 decimals ≈ 0.17px at 420). */
export function normCoord(v: number): number {
  return Math.min(1, Math.max(0, Math.round(v * 10000) / 10000));
}
