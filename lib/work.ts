/** Ordered showcase segments for the pinned 3D scroll sequence. */
export const workSlugs = [
  "ibajay-delivery",
  "blindspot",
  "procurement",
  "dtr-system",
  "iskolar",
  "school-voting-system",
] as const;

export type WorkSlug = (typeof workSlugs)[number];

/** Accent color per project — drives the 3D scene + UI highlights. */
export const accentBySlug: Record<WorkSlug, string> = {
  "ibajay-delivery": "#F97316",
  blindspot: "#7FA6C9",
  procurement: "#E93A7D",
  "dtr-system": "#3B82F6",
  iskolar: "#008BF3",
  "school-voting-system": "#60A5FA",
};

/** Height of the pinned sequence per project, in vh. */
export const SEGMENT_VH = 160;
