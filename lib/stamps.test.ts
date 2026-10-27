import { describe, expect, it } from "vitest";
import {
  STAMP_DWELL_MS,
  STAMP_MAX,
  buildImpression,
  hitTestZones,
  type StampZone,
} from "./stamps";

function zoneAt(text: string, rect: Partial<DOMRect>): StampZone {
  const el = document.createElement("div");
  el.getBoundingClientRect = () => {
    const r = { left: 0, top: 0, right: 0, bottom: 0, ...rect };
    return {
      ...r,
      width: r.right - r.left,
      height: r.bottom - r.top,
      x: r.left,
      y: r.top,
    } as DOMRect;
  };
  return { id: text, text, color: "#F5B841", el };
}

describe("hitTestZones", () => {
  it("returns the zone containing the pointer", () => {
    const z = zoneAt("A", { left: 10, top: 10, right: 50, bottom: 50 });
    expect(hitTestZones([z], 20, 20)).toBe(z);
  });

  it("returns null when the pointer is outside every zone", () => {
    const z = zoneAt("A", { left: 10, top: 10, right: 50, bottom: 50 });
    expect(hitTestZones([z], 200, 200)).toBeNull();
  });

  it("prefers the most recently registered zone when they overlap", () => {
    const a = zoneAt("A", { left: 0, top: 0, right: 100, bottom: 100 });
    const b = zoneAt("B", { left: 0, top: 0, right: 100, bottom: 100 });
    expect(hitTestZones([a, b], 10, 10)).toBe(b);
  });
});

describe("buildImpression", () => {
  it("anchors the impression in document space", () => {
    const z = zoneAt("SHIPPED", { left: 100, top: 200, right: 300, bottom: 400 });
    const imp = buildImpression(z, 0, 1000);
    expect(imp.docX).toBe(200);
    expect(imp.docY).toBe(300 + 1000);
  });

  it("keeps the rotation and opacity inside their ranges", () => {
    const z = zoneAt("SHIPPED", { left: 0, top: 0, right: 10, bottom: 10 });
    for (let i = 0; i < 50; i++) {
      const imp = buildImpression(z, 0, 0, () => i / 50);
      expect(Math.abs(imp.rotation)).toBeLessThanOrEqual(6);
      expect(imp.opacity).toBeGreaterThanOrEqual(0.82);
      expect(imp.opacity).toBeLessThanOrEqual(0.94);
    }
  });
});

describe("stamp constants", () => {
  it("uses the agreed dwell and cap", () => {
    expect(STAMP_DWELL_MS).toBe(220);
    expect(STAMP_MAX).toBe(12);
  });
});
