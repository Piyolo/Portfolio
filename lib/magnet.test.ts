import { describe, expect, it } from "vitest";
import { MAGNET_PULL, MAGNET_RADIUS, magnetPull } from "./magnet";

const center = { x: 100, y: 100 };

describe("magnetPull", () => {
  it("does nothing when the pointer is outside the radius", () => {
    const far = { x: 100 + MAGNET_RADIUS + 1, y: 100 };
    expect(magnetPull(center, far)).toEqual({ dx: 0, dy: 0, rotation: 0 });
  });

  it("pulls straight toward the pointer", () => {
    const p = magnetPull(center, { x: 200, y: 100 });
    expect(p.dx).toBeGreaterThan(0);
    expect(p.dy).toBeCloseTo(0, 6);
  });

  it("falls off linearly with distance", () => {
    const half = magnetPull(center, { x: 100 + MAGNET_RADIUS / 2, y: 100 });
    expect(half.dx).toBeCloseTo(MAGNET_PULL / 2, 5);
  });

  it("never pulls further than MAGNET_PULL", () => {
    for (const d of [0.5, 1, 20, 60, 100, 140]) {
      const p = magnetPull(center, { x: 100 + d, y: 100 });
      expect(Math.hypot(p.dx, p.dy)).toBeLessThanOrEqual(MAGNET_PULL + 1e-6);
    }
  });

  it("rotates in the direction of the pull", () => {
    expect(magnetPull(center, { x: 200, y: 100 }).rotation).toBeGreaterThan(0);
    expect(magnetPull(center, { x: 0, y: 100 }).rotation).toBeLessThan(0);
  });

  it("returns zero instead of NaN when the pointer is exactly on the sticker", () => {
    const p = magnetPull(center, center);
    expect(Number.isNaN(p.dx)).toBe(false);
    expect(p.dx).toBe(0);
    expect(p.dy).toBe(0);
  });
});
