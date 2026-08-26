/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static export — the site builds to plain files in ./out and runs
  // on any static host (GitHub Pages, Netlify, S3, nginx...). No server needed.
  output: "export",
  // Set NEXT_BASE_PATH when hosting from a sub-path (e.g. GitHub Pages
  // project site at /Portfolio). Leave unset for root-domain hosting.
  basePath: process.env.NEXT_BASE_PATH || "",
  images: { unoptimized: true },
};

export default nextConfig;
