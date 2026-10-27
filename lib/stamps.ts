/**
 * The ink-stamp toy — geometry and state for the rubber stamp that follows
 * the cursor and leaves impressions on the page.
 */

export const STAMP_DWELL_MS = 220;
export const STAMP_MAX = 12;

export type StampZone = {
  id: string;
  text: string;
  color: string;
  el: HTMLElement;
};

export type Impression = {
  id: string;
  text: string;
  color: string;
  /** Document-space x of the zone centre. */
  docX: number;
  /** Document-space y of the zone centre. */
  docY: number;
  /** Tilt in degrees, -6..6. */
  rotation: number;
  /** Ink coverage, 0.82..0.94. */
  opacity: number;
};

/**
 * The zone under the pointer, or null. Zones are tested newest-first so the
 * most recently registered one wins when they overlap.
 */
export function hitTestZones(
  zones: StampZone[],
  x: number,
  y: number,
): StampZone | null {
  for (let i = zones.length - 1; i >= 0; i--) {
    const r = zones[i].el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
      return zones[i];
    }
  }
  return null;
}

/**
 * Builds an impression anchored to the zone's centre in *document* space,
 * so it stays with the element it was stamped on when the page scrolls.
 */
export function buildImpression(
  zone: StampZone,
  scrollX: number,
  scrollY: number,
  random: () => number = Math.random,
): Impression {
  const rect = zone.el.getBoundingClientRect();
  return {
    id: `${zone.id}-${Date.now()}-${Math.round(random() * 1e6)}`,
    text: zone.text,
    color: zone.color,
    docX: rect.left + rect.width / 2 + scrollX,
    docY: rect.top + rect.height / 2 + scrollY,
    rotation: (random() * 2 - 1) * 6,
    opacity: 0.82 + random() * 0.12,
  };
}
