import { describe, expect, it } from "vitest";
import { buildShards } from "./paperShards";

const opts = { cols: 6, rows: 8, width: 1200, height: 1600, seed: 7 };

describe("buildShards", () => {
  it("returns one shard per cell", () => {
    expect(buildShards(opts)).toHaveLength(48);
  });

  it("is deterministic for a given seed", () => {
    expect(buildShards(opts)).toEqual(buildShards(opts));
  });

  it("produces different shards for a different seed", () => {
    expect(buildShards({ ...opts, seed: 8 })).not.toEqual(buildShards(opts));
  });

  it("keeps every shard inside the viewBox", () => {
    for (const s of buildShards(opts)) {
      expect(s.cx).toBeGreaterThanOrEqual(-40);
      expect(s.cx).toBeLessThanOrEqual(opts.width + 40);
      expect(s.cy).toBeGreaterThanOrEqual(-40);
      expect(s.cy).toBeLessThanOrEqual(opts.height + 40);
    }
  });

  it("gives every shard a non-empty closed path", () => {
    for (const s of buildShards(opts)) {
      expect(s.d.startsWith("M")).toBe(true);
      expect(s.d).toMatch(/Z$/);
    }
  });

  it("keeps the idle float subtle", () => {
    for (const s of buildShards(opts)) {
      expect(Math.abs(s.fx)).toBeLessThanOrEqual(16);
      expect(Math.abs(s.fy)).toBeLessThanOrEqual(16);
      expect(Math.abs(s.fr)).toBeLessThanOrEqual(0.6);
      expect(s.duration).toBeGreaterThanOrEqual(7);
      expect(s.duration).toBeLessThanOrEqual(11);
    }
  });
});
