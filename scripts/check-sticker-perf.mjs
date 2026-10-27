/** Assert that moving the cursor over the Skills board stays responsive. */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

const MEDIAN_LIMIT_MS = 50;
const P95_LIMIT_MS = 100;

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3100/", { waitUntil: "networkidle" });
await page.locator("#skills").scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);

const board = page.locator("#skills div.relative.mt-10").first();
const sticker = board.locator(":scope > div").first();
const box = await sticker.boundingBox();
if (!box) throw new Error("Could not locate a skill sticker");

await page.evaluate(() => {
  const frames = [];
  let previous = performance.now();
  const start = previous;
  const tick = (now) => {
    frames.push(now - previous);
    previous = now;
    if (now - start < 2600) requestAnimationFrame(tick);
    else window.__stickerFrames = frames;
  };
  window.__stickerFrames = null;
  requestAnimationFrame(tick);
});

const cx = box.x + box.width / 2;
const cy = box.y + box.height / 2;
for (let i = 0; i < 30; i++) {
  const angle = (i / 30) * Math.PI * 2;
  await page.mouse.move(cx + Math.cos(angle) * 170, cy + Math.sin(angle) * 170, {
    steps: 2,
  });
  await page.waitForTimeout(45);
}
await page.waitForFunction(() => Array.isArray(window.__stickerFrames), null, {
  timeout: 15000,
});

const frames = await page.evaluate(() => window.__stickerFrames);
const sorted = [...frames].sort((a, b) => a - b);
const median = sorted[Math.floor(sorted.length * 0.5)];
const p95 = sorted[Math.floor(sorted.length * 0.95)];

console.log(
  `frames=${frames.length} median=${median.toFixed(1)}ms p95=${p95.toFixed(1)}ms`,
);

await browser.close();

if (median > MEDIAN_LIMIT_MS || p95 > P95_LIMIT_MS) {
  console.error(
    `FAIL - sticker hover is janky (limits: median ${MEDIAN_LIMIT_MS}ms, p95 ${P95_LIMIT_MS}ms)`,
  );
  process.exit(1);
}
console.log("PASS - sticker hover stays within frame budget");
