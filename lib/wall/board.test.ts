import { describe, it, expect } from "vitest";
import { RATE_RULES, windowOf } from "./rateLimit";
import { firstOpenSlot, clampToBoard, tiltFromId, BOARD_BOUNDS } from "./board";

describe("windowOf", () => {
  it("allows the first action, blocks the second inside the window", () => {
    const now = 100_000;
    const first = windowOf([], now, RATE_RULES.post);
    expect(first.allowed).toBe(true);
    first.kept.push(now); // caller records the successful action

    const second = windowOf(first.kept, now + 1_000, RATE_RULES.post);
    expect(second.allowed).toBe(false);
  });

  it("allows again once the window has passed, pruning old stamps", () => {
    const now = 100_000;
    const { kept } = windowOf([], now, RATE_RULES.post);
    kept.push(now);
    const later = now + RATE_RULES.post.windowMs + 1;
    const res = windowOf(kept, later, RATE_RULES.post);
    expect(res.allowed).toBe(true);
    expect(res.kept).toEqual([]); // old stamp dropped
  });

  it("enforces the patch rule: 60 per minute", () => {
    let stamps: number[] = [];
    const t = 1_000;
    let allowed = 0;
    for (let i = 0; i < 61; i++) {
      const r = windowOf(stamps, t, RATE_RULES.patch);
      stamps = r.kept;
      if (r.allowed) {
        stamps.push(t);
        allowed++;
      }
    }
    expect(allowed).toBe(60); // 61st burst inside the minute is blocked

    // and the window frees up once it expires
    const later = t + RATE_RULES.patch.windowMs + 1;
    expect(windowOf(stamps, later, RATE_RULES.patch).allowed).toBe(true);
  });
});

describe("firstOpenSlot", () => {
  it("starts at the first grid slot when the board is empty", () => {
    expect(firstOpenSlot([])).toEqual({ x: 12.5, y: 14 });
  });

  it("is deterministic — same occupancy, same slot", () => {
    const occ = [{ x: 12.5, y: 14 }];
    expect(firstOpenSlot(occ)).toEqual(firstOpenSlot(occ));
    expect(firstOpenSlot(occ)).toEqual({ x: 31.25, y: 14 });
  });

  it("skips occupied slots in reading order", () => {
    const occ = [
      { x: 12.5, y: 14 },
      { x: 31.25, y: 14 },
      { x: 50, y: 14 },
    ];
    expect(firstOpenSlot(occ)).toEqual({ x: 68.75, y: 14 });
  });

  it("moves to the next row rather than stacking", () => {
    const occ = [{ x: 12.5, y: 14 }, { x: 31.25, y: 14 }, { x: 50, y: 14 }, { x: 68.75, y: 14 }, { x: 87.5, y: 14 }];
    expect(firstOpenSlot(occ).y).toBe(38);
  });

  it("laps the grid with an offset when completely full (20+ notes)", () => {
    const occ: { x: number; y: number }[] = [];
    for (const y of [14, 38, 62, 84]) for (const x of [12.5, 31.25, 50, 68.75, 87.5]) occ.push({ x, y });
    const slot = firstOpenSlot(occ);
    expect(slot.x).toBeGreaterThanOrEqual(BOARD_BOUNDS.min);
    expect(slot.x).toBeLessThanOrEqual(BOARD_BOUNDS.max);
    expect(slot.y).toBeGreaterThanOrEqual(BOARD_BOUNDS.min);
    expect(slot.y).toBeLessThanOrEqual(BOARD_BOUNDS.max);
    // deterministic across calls
    expect(firstOpenSlot(occ)).toEqual(slot);
  });
});

describe("clampToBoard", () => {
  it("clamps into the safe band", () => {
    expect(clampToBoard(-10)).toBe(BOARD_BOUNDS.min);
    expect(clampToBoard(150)).toBe(BOARD_BOUNDS.max);
    expect(clampToBoard(50)).toBe(50);
  });
});

describe("tiltFromId", () => {
  it("is stable per id and within ±2°", () => {
    const a = tiltFromId("abc-123");
    expect(tiltFromId("abc-123")).toBe(a);
    expect(Math.abs(a)).toBeLessThanOrEqual(2);
    expect(tiltFromId("other-id")).not.toBe(a);
  });
});
