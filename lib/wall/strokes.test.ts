import { describe, it, expect, vi } from "vitest";
import {
  renderDoc,
  renderStroke,
  normCoord,
  TOOLS,
  WALL_DOC_VERSION,
  type WallStroke,
} from "./strokes";

/** Minimal recording 2D context — every drawing call is captured. */
function recordingCtx() {
  const calls: string[] = [];
  const proxy: CanvasRenderingContext2D = {
    globalAlpha: 1,
    strokeStyle: "",
    fillStyle: "",
    lineCap: "butt",
    lineJoin: "miter",
    lineWidth: 1,
    beginPath: () => calls.push("beginPath"),
    closePath: () => calls.push("closePath"),
    moveTo: (x, y) => calls.push(`moveTo(${x.toFixed(2)},${y.toFixed(2)})`),
    lineTo: (x, y) => calls.push(`lineTo(${x.toFixed(2)},${y.toFixed(2)})`),
    quadraticCurveTo: (cx, cy, x, y) =>
      calls.push(`quad(${cx.toFixed(2)},${cy.toFixed(2)},${x.toFixed(2)},${y.toFixed(2)})`),
    arc: (x, y, r) => calls.push(`arc(${x.toFixed(2)},${y.toFixed(2)},${r.toFixed(2)})`),
    stroke: () => calls.push(`stroke#a=${Number(proxy.globalAlpha).toFixed(2)}#${String(proxy.strokeStyle)}`),
    fill: () => calls.push(`fill#a=${Number(proxy.globalAlpha).toFixed(2)}#${String(proxy.fillStyle)}`),
    clearRect: () => calls.push("clearRect"),
    setTransform: () => calls.push("setTransform"),
    save: () => calls.push("save"),
    restore: () => calls.push("restore"),
  } as unknown as CanvasRenderingContext2D;
  return { ctx: proxy, calls };
}

const sample: WallStroke = {
  tool: "pen",
  color: "#211D19",
  points: [
    { x: 0.1, y: 0.2 },
    { x: 0.4, y: 0.5 },
    { x: 0.7, y: 0.3 },
    { x: 0.9, y: 0.8 },
  ],
};

describe("renderStroke", () => {
  it("is deterministic — same stroke, same commands, every time", () => {
    const a = recordingCtx();
    const b = recordingCtx();
    const jittery: WallStroke = { tool: "crayon", color: "#C22460", points: sample.points };
    renderStroke(a.ctx, jittery, 420);
    renderStroke(b.ctx, jittery, 420);
    expect(a.calls).toEqual(b.calls);
    expect(a.calls.length).toBeGreaterThan(10);
  });

  it("never consults Math.random while rendering", () => {
    const spy = vi.spyOn(Math, "random");
    const { ctx, calls } = recordingCtx();
    renderStroke(ctx, { tool: "pencil", color: "#211D19", points: sample.points }, 420);
    renderStroke(ctx, { tool: "crayon", color: "#211D19", points: sample.points }, 420);
    expect(spy).not.toHaveBeenCalled();
    expect(calls.length).toBeGreaterThan(10);
    spy.mockRestore();
  });

  it("scales points into the given size (0..size)", () => {
    const { ctx, calls } = recordingCtx();
    renderStroke(ctx, sample, 100);
    const coords = calls
      .filter((c) => c.startsWith("moveTo") || c.startsWith("lineTo"))
      .join(" ");
    // first point is (0.1, 0.2) → (10, 20) at size 100
    expect(coords).toContain("moveTo(10.00,20.00)");
    expect(coords).toContain("lineTo(90.00,80.00)");
  });

  it("renders at any size without touching out-of-bounds coordinates", () => {
    for (const size of [80, 150, 420, 900]) {
      const { ctx, calls } = recordingCtx();
      renderStroke(ctx, sample, size);
      const nums = calls.join(" ").match(/-?\d+\.\d+/g) ?? [];
      const coords = nums.map(Number).filter((n) => n >= 0 && n <= 1000);
      expect(coords.length).toBe(nums.length);
      const xs = nums.map(Number);
      expect(Math.max(...xs)).toBeLessThanOrEqual(size * 2); // widths add margin
    }
  });

  it("uses each tool's character (alpha / cap / segment shape)", () => {
    const perTool: Record<string, string[]> = {};
    for (const tool of TOOLS) {
      const { ctx, calls } = recordingCtx();
      renderStroke(ctx, { tool, color: "#E4572E", points: sample.points }, 420);
      perTool[tool] = calls;
    }
    // marker draws per-segment strokes → more stroke calls than pen's single spline
    expect(perTool.marker.filter((c) => c.startsWith("stroke#")).length).toBeGreaterThan(
      perTool.pen.filter((c) => c.startsWith("stroke#")).length,
    );
    // marker alpha is 0.85 (not fully opaque), pen is opaque
    expect(perTool.marker.join(" ")).toContain("#a=0.85");
    expect(perTool.pen.join(" ")).toContain("#a=1.00");
    // pencil draws two passes
    expect(perTool.pencil.filter((c) => c.startsWith("stroke#")).length).toBe(2);
    // crayon is dab-based (fills, not strokes)
    expect(perTool.crayon.some((c) => c.startsWith("fill#"))).toBe(true);
    expect(perTool.crayon.some((c) => c.startsWith("stroke#"))).toBe(false);
  });

  it("renderDoc paints every stroke and ignores empty documents", () => {
    const { ctx, calls } = recordingCtx();
    renderDoc(ctx, { v: WALL_DOC_VERSION, strokes: [sample, { ...sample, tool: "marker" }] }, 420);
    const strokes = calls.filter((c) => c.startsWith("stroke#"));
    expect(strokes.length).toBeGreaterThan(1);

    const empty = recordingCtx();
    renderDoc(empty.ctx, { v: WALL_DOC_VERSION, strokes: [] }, 420);
    expect(empty.calls).toEqual([]);
  });
});

describe("normCoord", () => {
  it("clamps to 0..1 and rounds to 4 decimals", () => {
    expect(normCoord(-0.5)).toBe(0);
    expect(normCoord(1.7)).toBe(1);
    expect(normCoord(0.123456)).toBe(0.1235);
    expect(normCoord(0.5)).toBe(0.5);
  });
});
