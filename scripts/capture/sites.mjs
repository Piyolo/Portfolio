/**
 * Side-project capture configuration.
 *
 * `scrollSteps` divide the page's own scroll height into an eased-looking
 * march down (mouse wheel, which carries real scroll intent into sites with
 * custom scroll handling); `holdMs` lets the bottom of the page breathe.
 */
export const sites = [
  { slug: "vesper", url: "https://vesper-synth-steaive.vercel.app/", scrollSteps: 16, holdMs: 1400 },
  { slug: "vanta", url: "https://vanta-steaive.vercel.app/", scrollSteps: 14, holdMs: 1400 },
  { slug: "marginalia", url: "https://bookstore-lovat-nu.vercel.app/", scrollSteps: 16, holdMs: 1400 },
  { slug: "nike-collage", url: "https://nike-collage-showcase.vercel.app/", scrollSteps: 18, holdMs: 1600 },
  { slug: "canon-collage", url: "https://canon-collage-showcase.vercel.app/", scrollSteps: 18, holdMs: 1600 },
  { slug: "chess-minds", url: "https://chess-minds-showcase.vercel.app/", scrollSteps: 14, holdMs: 1400 },
];

/** Poster-frame width/height — the raw webm is already the shipping size. */
export const VIDEO_SIZE = { width: 640, height: 400 };
