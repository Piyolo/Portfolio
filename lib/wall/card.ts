/* =====================================================================
   Freedom Wall — card shape shared by the API, the desk and the board.
   Client-safe: no node imports (the store stays server-only).
   ===================================================================== */

import type { WallDoc } from "./strokes";

export interface WallCard {
  id: string;
  /** paper colour, #rrggbb */
  paper: string;
  strokes: WallDoc;
  /** center position, % of board */
  x: number;
  y: number;
  z: number;
  /** fixed tilt, assigned once from the id */
  rot: number;
  createdAt: string;
}

/** Short date for the little corner stamp: "Oct 27". */
export function cardDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
