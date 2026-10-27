import { describe, it, expect } from "vitest";
import { validateDoc, docHasInk, WALL_LIMITS } from "./validate";
import type { WallDoc, WallStroke } from "./strokes";

const pt = (x = 0.5, y = 0.5) => ({ x, y });
const stroke = (over: Partial<WallStroke> = {}): WallStroke => ({
  tool: "pen",
  color: "#211D19",
  points: [pt(), pt(0.6, 0.6)],
  ...over,
});
const docOf = (...strokes: WallStroke[]): WallDoc => ({ v: 1, strokes });

describe("validateDoc", () => {
  it("accepts a well-formed document", () => {
    expect(validateDoc(docOf(stroke()))).toEqual({ ok: true });
    expect(validateDoc(docOf())).toEqual({ ok: true }); // empty note is structurally fine
  });

  it("rejects non-objects and wrong versions", () => {
    expect(validateDoc(null).ok).toBe(false);
    expect(validateDoc("hi").ok).toBe(false);
    expect(validateDoc({ v: 2, strokes: [] }).ok).toBe(false);
    expect(validateDoc({ strokes: [] }).ok).toBe(false);
  });

  it("caps the stroke count", () => {
    const many = Array.from({ length: WALL_LIMITS.maxStrokes + 1 }, () => stroke());
    const res = validateDoc(docOf(...many));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toContain("strokes");
  });

  it("caps the total point count across strokes", () => {
    const pts = Array.from({ length: 400 }, (_, i) => pt(i / 400, i / 400));
    const strokes = Array.from({ length: 40 }, () => stroke({ points: pts }));
    const res = validateDoc(docOf(...strokes)); // 16k points > 15k
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toContain("points");
  });

  it("rejects coordinates outside [0,1] (beyond slack)", () => {
    expect(validateDoc(docOf(stroke({ points: [pt(1.5, 0.5)] }))).ok).toBe(false);
    expect(validateDoc(docOf(stroke({ points: [pt(-0.2, 0.5)] }))).ok).toBe(false);
    // tiny wobble from pointer rounding is allowed
    expect(validateDoc(docOf(stroke({ points: [pt(1.0005, 0.5)] }))).ok).toBe(true);
  });

  it("rejects non-finite coordinates", () => {
    expect(validateDoc(docOf(stroke({ points: [{ x: NaN, y: 0.5 }] }))).ok).toBe(false);
    expect(validateDoc(docOf(stroke({ points: [{ x: Infinity, y: 0.5 }] }))).ok).toBe(false);
  });

  it("rejects unknown tools and malformed colours", () => {
    expect(validateDoc(docOf(stroke({ tool: "eraser" as never }))).ok).toBe(false);
    expect(validateDoc(docOf(stroke({ color: "red" }))).ok).toBe(false);
    expect(validateDoc(docOf(stroke({ color: "#fff" }))).ok).toBe(false);
    expect(validateDoc(docOf(stroke({ color: "#GGGGGG" }))).ok).toBe(false);
  });

  it("rejects empty or missing point arrays", () => {
    expect(validateDoc(docOf(stroke({ points: [] }))).ok).toBe(false);
    expect(validateDoc({ v: 1, strokes: [{ tool: "pen", color: "#211D19" }] }).ok).toBe(false);
  });
});

describe("docHasInk", () => {
  it("is false only when nothing is drawn", () => {
    expect(docHasInk(docOf())).toBe(false);
    expect(docHasInk(docOf(stroke()))).toBe(true);
  });
});
