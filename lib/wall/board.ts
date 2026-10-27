/* =====================================================================
   Freedom Wall — board placement.

   Cards live at center coordinates in percent of the board. New cards
   land at the FIRST OPEN SLOT found by a left→right, top→bottom scan of
   a tidy grid — deterministic, never random — and anyone can drag any
   card anywhere after that. Pure functions, fully testable.
   ===================================================================== */

export interface BoardPos {
  x: number;
  y: number;
}

/** Grid of candidate slots, scanned in reading order. */
const SLOT_COLS = [12.5, 31.25, 50, 68.75, 87.5];
const SLOT_ROWS = [14, 38, 62, 84];

/** A slot counts as taken when a card's center sits within this radius. */
const TAKEN_RADIUS = 13;

export const BOARD_BOUNDS = { min: 6, max: 94 } as const;

export function clampToBoard(v: number): number {
  return Math.min(BOARD_BOUNDS.max, Math.max(BOARD_BOUNDS.min, v));
}

/**
 * First open slot on the grid: scan rows top→bottom, columns left→right,
 * and return the first one with no existing card near it. Deterministic
 * given the same occupancy — two visitors posting the same moment both
 * get a tidy, non-overlapping start. When every slot is taken (more than
 * 20 notes), lap the grid with a small deterministic offset instead of
 * piling everything at one point.
 */
export function firstOpenSlot(existing: BoardPos[]): BoardPos {
  for (const y of SLOT_ROWS) {
    for (const x of SLOT_COLS) {
      const occupied = existing.some(
        (p) => Math.hypot(p.x - x, p.y - y) < TAKEN_RADIUS,
      );
      if (!occupied) return { x, y };
    }
  }
  // Grid full — second lap: same cells nudged by a stable per-lap offset.
  const lap = Math.floor(existing.length / (SLOT_COLS.length * SLOT_ROWS.length));
  const i = existing.length % (SLOT_COLS.length * SLOT_ROWS.length);
  return {
    x: Math.min(94, Math.max(6, SLOT_COLS[i % SLOT_COLS.length] + lap * 2.4)),
    y: Math.min(94, Math.max(6, SLOT_ROWS[Math.floor(i / SLOT_COLS.length)] + lap * 3.2)),
  };
}

/** Tiny per-card tilt, assigned once from the card id (never re-rolled). */
export function tiltFromId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (Math.imul(h, 31) + id.charCodeAt(i)) | 0;
  }
  // map into [-2, 2] degrees
  return (((h >>> 0) % 400) / 100) - 2;
}
