/**
 * Screenshot sweep of the exported site — used during development to eyeball
 * the four pages at three widths.
 *
 * Usage:
 *   npm run build
 *   node scripts/serve.mjs 3100 &
 *   node scripts/shoot.mjs [outDir]
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { launchOptions, describeBrowser } from "./browser.mjs";

const BASE = process.env.SHOOT_BASE ?? "http://localhost:3100";
const OUT = path.resolve(process.argv[2] ?? "manifests/verify");

const ROUTES = [
  ["/", "whatido"],
  ["/about/", "about"],
  ["/work/", "work"],
  ["/contact/", "contact"],
];

const VIEWPORTS = [
  ["desktop", 1440, 900],
  ["tablet", 768, 1024],
  ["mobile", 375, 812],
];

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
await mkdir(OUT, { recursive: true });

for (const [label, width, height] of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width, height } });
  for (const [route, name] of ROUTES) {
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    // Scroll the whole page first so lazy-loaded images and the Reveal
    // animations have fired — a full-page screenshot of a never-scrolled
    // page captures blank sections.
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let y = 0;
        const step = () => {
          y += window.innerHeight * 0.75;
          window.scrollTo(0, y);
          if (y < document.body.scrollHeight) setTimeout(step, 110);
          else {
            setTimeout(() => {
              window.scrollTo(0, 0);
              setTimeout(resolve, 500);
            }, 1200);
          }
        };
        step();
      });
    });
    await page.waitForTimeout(3000);
    await page.screenshot({
      path: path.join(OUT, `${name}-${label}.png`),
      fullPage: true,
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    console.log(`${name}-${label}.png  overflow=${overflow}px`);
  }
  await page.close();
}

await browser.close();
console.log(`\nwrote to ${OUT}`);
