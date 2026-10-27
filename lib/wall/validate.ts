/* =====================================================================
   Freedom Wall — payload validation, shared by the API route and the
   desk (so the client can fail fast with the same rules the server
   enforces). Pure functions, no I/O.
   ===================================================================== */

import { TOOLS, type WallDoc, type WallStroke } from "./strokes";

/** Hard caps — also mirrored in the POST body size limit (~200KB). */
export const WALL_LIMITS = {
  maxStrokes: 80,
  maxPoints: 15_000,
  /** normalized coords may wobble this far outside [0,1] before rejection */
  coordSlack: 0.001,
} as const;

const HEX = /^#[0-9a-fA-F]{6}$/;

export type ValidationResult =
  | { ok: true }
  | { ok: false; reason: string };

const OK: ValidationResult = { ok: true };

function bad(reason: string): ValidationResult {
  return { ok: false, reason };
}

function validStroke(s: unknown): s is WallStroke {
  if (typeof s !== "object" || s === null) return false;
  const st = s as Partial<WallStroke>;
  if (!TOOLS.includes(st.tool as WallStroke["tool"])) return false;
  if (typeof st.color !== "string" || !HEX.test(st.color)) return false;
  if (!Array.isArray(st.points) || st.points.length === 0) return false;
  for (const p of st.points) {
    if (typeof p?.x !== "number" || typeof p?.y !== "number") return false;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return false;
  }
  return true;
}

/**
 * Validate a drawing document. Checks structure, tool/color enums, the
 * stroke and point caps, and that every coordinate is normalized.
 */
export function validateDoc(doc: unknown): ValidationResult {
  if (typeof doc !== "object" || doc === null) return bad("not an object");
  const d = doc as Partial<WallDoc>;
  if (d.v !== 1) return bad(`unsupported version: ${String(d.v)}`);
  if (!Array.isArray(d.strokes)) return bad("strokes missing");
  if (d.strokes.length > WALL_LIMITS.maxStrokes) {
    return bad(`too many strokes (max ${WALL_LIMITS.maxStrokes})`);
  }
  let points = 0;
  const slack = WALL_LIMITS.coordSlack;
  for (const s of d.strokes) {
    if (!validStroke(s)) return bad("invalid stroke");
    points += s.points.length;
    if (points > WALL_LIMITS.maxPoints) {
      return bad(`too many points (max ${WALL_LIMITS.maxPoints})`);
    }
    for (const p of s.points) {
      if (p.x < -slack || p.x > 1 + slack || p.y < -slack || p.y > 1 + slack) {
        return bad("coordinate out of range");
      }
    }
  }
  return OK;
}

/** True when the document has any visible mark (not just an empty note). */
export function docHasInk(doc: WallDoc): boolean {
  return doc.strokes.some((s) => s.points.length > 0);
}
