import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {(phase: string) => import("next").NextConfig} */
export default (phase) => ({
  // Dev and production caches cannot share one directory: a production build
  // followed by `next dev` leaves the dev runtime pointing at missing chunks.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  // Standard Next build (no `output: "export"`) since the Freedom Wall needs
  // the /api/wall route handler in front of Neon. Every PAGE still prerenders
  // statically at build time — only the API routes run on the server.
  // Set NEXT_BASE_PATH when hosting from a sub-path (e.g. GitHub Pages
  // project site at /Portfolio). Leave unset for root-domain hosting.
  basePath: process.env.NEXT_BASE_PATH || "",
  // Every route is served as a directory index (out/work/index.html), so
  // /work/ resolves on GitHub Pages, Netlify, Vercel and plain nginx alike.
  trailingSlash: true,
  images: { unoptimized: true },
});
