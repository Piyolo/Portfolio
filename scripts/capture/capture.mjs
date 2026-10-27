/**
 * Records a preview webm for every side project in sites.mjs.
 *
 * Headed system Chrome (real GPU — two of these sites are WebGL), Playwright
 * recordVideo at the shipping 640x400, so the raw webm needs no transcoding.
 * Each bundle:
 *   npm run capture                  (the six scroll sites)
 *   node scripts/capture/tape04.mjs  (the game, separately — it needs pointer lock)
 *
 * The existing .jpg screenshots stay in place untouched as the video posters.
 */
import { chromium } from "playwright";
import { mkdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { sites, VIDEO_SIZE } from "./sites.mjs";
import { launchOptions } from "../browser.mjs";

const OUT = path.resolve("public/showcase/personal");

async function captureOne(browser, site) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: path.join(OUT, ".tmp"), size: VIDEO_SIZE },
  });
  const page = await context.newPage();
  try {
    // networkidle can never settle on some of these (audio worklet, analytics,
    // long-lived sockets) — cap the wait and fall through to readiness polling
    await page.goto(site.url, { waitUntil: "networkidle", timeout: 12000 });
  } catch {
    // wait until the document is actually ready to be seen on video
    await page
      .waitForFunction(() => document.readyState === "complete", null, { timeout: 8000 })
      .catch(() => {});
  }
  await page.waitForTimeout(2000);

  // Wheel-scroll down in steps so scroll-driven sites actually scrub, breathe
  // at the bottom, then ride back to the top for a seamless loop point.
  const scrollable = await page.evaluate(() =>
    Math.max(600, document.documentElement.scrollHeight - window.innerHeight),
  );
  for (let i = 1; i <= site.scrollSteps; i++) {
    await page.mouse.wheel(0, scrollable / site.scrollSteps);
    await page.waitForTimeout(130);
  }
  await page.waitForTimeout(site.holdMs);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await page.waitForTimeout(900);

  // The video file matures on close: grab the handle, finalize the context,
  // only then can its path be resolved.
  const video = page.video();
  await page.close();
  await context.close();
  const tmp = await video.path();
  await rename(tmp, path.join(OUT, `${site.slug}.webm`));
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(path.join(OUT, ".tmp"), { recursive: true });

  const only = process.argv[2] ?? null;
  const targets = only ? sites.filter((s) => s.slug === only) : sites;
  if (targets.length === 0) {
    console.error(`no site matches "${only}"`);
    process.exit(1);
  }

  const browser = await chromium.launch(launchOptions({ headless: false }));
  const failed = [];

  for (const site of targets) {
    try {
      await captureOne(browser, site);
      const kb = Math.round((await stat(path.join(OUT, `${site.slug}.webm`))).size / 1024);
      console.log(`captured ${site.slug}  (${kb} KB)`);
      if (kb < 100) {
        console.warn(`  !! ${site.slug} is suspiciously small — the page may not have rendered`);
        failed.push(site.slug);
      }
    } catch (err) {
      console.error(`FAILED ${site.slug}:`, err.message);
      failed.push(site.slug);
    }
  }

  await browser.close();
  await rm(path.join(OUT, ".tmp"), { recursive: true, force: true });

  if (failed.length) {
    console.error(`recapture needed: ${failed.join(", ")}`);
    process.exit(1);
  }
}

main();
