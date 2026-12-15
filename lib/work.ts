/** Ordered showcase segments for the pinned scrapbook sequence. */
export const workSlugs = [
  "mc-supervisor",
  "ibajay-delivery",
  "blindspot",
  "procurement",
  "dtr-system",
  "iskolar",
  "school-voting-system",
] as const;

export type WorkSlug = (typeof workSlugs)[number];

/** Accent color per project — drives the scene + UI highlights. */
export const accentBySlug: Record<WorkSlug, string> = {
  "mc-supervisor": "#7C3AED",
  "ibajay-delivery": "#F97316",
  blindspot: "#38618C",
  procurement: "#C22460",
  "dtr-system": "#3B82F6",
  iskolar: "#008BF3",
  "school-voting-system": "#16A34A",
};

/** Height of the pinned sequence per project, in vh. */
export const SEGMENT_VH = 160;

/** Scrapbook metadata per project — tape, tilt, polaroid caption + margin note. */
export const scrapBySlug: Record<
  WorkSlug,
  {
    tape: string;
    tilt: number;
    caption: string;
    note: string;
    /** Short name for the index rail on the work page. */
    shortTitle: string;
  }
> = {
  "mc-supervisor": {
    tape: "#7C3AED",
    tilt: -1.5,
    caption: "servers, minus the terminal",
    note: "whole build orchestrated through multi-agent workflows",
    shortTitle: "MC - Supervisor",
  },
  "ibajay-delivery": {
    tape: "#F97316",
    tilt: -2,
    caption: "the one-month hometown build 🍜",
    note: "shipped in 30 days — still my proudest sprint",
    shortTitle: "IbajayEats",
  },
  blindspot: {
    tape: "#38618C",
    tilt: 1.5,
    caption: "seeing the world, out loud",
    note: "research → prototype → real users, all on-device",
    shortTitle: "BlindSpot",
  },
  procurement: {
    tape: "#C22460",
    tilt: -1,
    caption: "gov paperwork, minus the paperwork",
    note: "the office still runs on this every day",
    shortTitle: "Procurement",
  },
  "dtr-system": {
    tape: "#3B82F6",
    tilt: 2,
    caption: "face-first attendance",
    note: "no more manual logbooks, ever again",
    shortTitle: "FRS DTR",
  },
  iskolar: {
    tape: "#008BF3",
    tilt: -2.5,
    caption: "scholar life, organized",
    note: "built for DOST Region VI scholars",
    shortTitle: "iSkolar",
  },
  "school-voting-system": {
    tape: "#16A34A",
    tilt: 1,
    caption: "one person, one vote",
    note: "race-condition-free since day one",
    shortTitle: "AccVote",
  },
};
