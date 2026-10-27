/* =====================================================================
   Freedom Wall — rate limiting.

   The API keeps an in-memory window of recent actions per IP hash.
   Pure math here (windowOf / shouldAllow) so it's testable; the route
   owns the Map. One process = one window, which is exactly right for
   a portfolio-scale wall behind one serverless region.
   ===================================================================== */

export interface RateRule {
  /** how many actions allowed … */
  limit: number;
  /** … within this window, in ms */
  windowMs: number;
}

export const RATE_RULES = {
  /** one sticky note per half minute per visitor */
  post: { limit: 1, windowMs: 30_000 } as RateRule,
  /** drops (PATCHes) — one per second is generous for honest dragging */
  patch: { limit: 60, windowMs: 60_000 } as RateRule,
} as const;

/**
 * Drop timestamps that fell out of the window and decide whether one more
 * action is allowed. Mutates nothing — returns the pruned list plus the
 * verdict, so the caller stores the pruned list either way.
 */
export function windowOf(
  timestamps: number[],
  now: number,
  rule: RateRule,
): { allowed: boolean; kept: number[] } {
  const cutoff = now - rule.windowMs;
  const kept = timestamps.filter((t) => t > cutoff);
  return { allowed: kept.length < rule.limit, kept };
}
