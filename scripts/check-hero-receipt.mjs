/**
 * Hero receipt probe — the "receipt of interest" scrap must exist exactly
 * once, never overlap the cut-paper headline, and hold its x position while
 * the hero scrolls (it used to re-anchor to a transformed wrapper and jump
 * into the middle of the headline).
 *
 * Usage: BASE_URL=http://localhost:3000 node scripts/check-hero-receipt.mjs
 * Defaults to the production export on :3100.
 */
import assert from "node:assert/strict";
import { launchOptions } from "./browser.mjs";
import { chromium, devices } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const VIEWPORTS = [
  ["1440", { width: 1440, height: 900 }],
  ["1240", { width: 1240, height: 900 }],
  ["1024", { width: 1024, height: 900 }],
  ["900", { width: 900, height: 900 }],
  ["768", { width: 768, height: 1024 }],
  ["390", devices["iPhone 13"].viewport],
];

const browser = await chromium.launch(launchOptions());
let failures = 0;

const read = (page) =>
  page.evaluate(() => {
    const receipt = [...document.querySelectorAll("p")].find(
      (p) => p.textContent.trim() === "receipt of interest"
    )?.parentElement;
    const h1 = document.querySelector("h1");
    const lines = h1
      ? [...h1.querySelectorAll("span.inline-block.whitespace-nowrap")].map((l) => {
          const b = l.getBoundingClientRect();
          return { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
        })
      : [];
    const b = receipt?.getBoundingClientRect();
    const rect = b && { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
    return {
      receiptCount: receipt ? 1 : 0,
      rect,
      lines,
      viewport: { inner: innerWidth, client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth },
    };
  });

for (const [label, vp] of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(3500);

    const start = await read(page);
    assert.equal(start.receiptCount, 1, `${label}: expected exactly one receipt, got ${start.receiptCount}`);
    assert.ok(start.rect, `${label}: receipt has no box`);
    assert.ok(
      start.viewport.scroll <= start.viewport.client,
      `${label}: page overflows (${start.viewport.scroll} > ${start.viewport.client})`
    );

    for (const line of start.lines) {
      const overlapX = Math.min(start.rect.right, line.right) - Math.max(start.rect.left, line.left);
      const overlapY = Math.min(start.rect.bottom, line.bottom) - Math.max(start.rect.top, line.top);
      assert.ok(
        !(overlapX > 0.5 && overlapY > 0.5),
        `${label}: receipt overlaps a headline line by ${overlapX.toFixed(1)}×${overlapY.toFixed(1)}px`
      );
    }

    for (const frac of [0.25, 0.5]) {
      await page.evaluate((f) => {
        const hero = document.querySelector("#top");
        window.scrollTo(0, hero.offsetTop + hero.offsetHeight * f);
      }, frac);
      await page.waitForTimeout(1200);
      const scrolled = await read(page);
      assert.ok(scrolled.rect, `${label}: receipt disappeared at ${frac}`);
      assert.ok(
        Math.abs(scrolled.rect.left - start.rect.left) < 1.5,
        `${label}: receipt drifted ${(scrolled.rect.left - start.rect.left).toFixed(1)}px at ${frac} scroll`
      );
    }

    if (label === "1440" || label === "390") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(700);
      await page.screenshot({ path: `manifests/review/hero-receipt-${label}.png` });
    }
    console.log(`PASS  ${label}: one receipt, clear of the headline, x steady while scrolling`);
  } catch (err) {
    failures += 1;
    console.error(`FAIL  ${label}: ${err.message}`);
  }
  await ctx.close();
}

await browser.close();
if (failures) {
  console.error(`\n${failures} viewport(s) failed`);
  process.exit(1);
}
console.log("\nALL PASS");
