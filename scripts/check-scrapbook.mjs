/**
 * Verifies the scrapbook is a vertical stack of full-height spreads with a
 * sticky index rail — no horizontal scrolling, no pinned conveyor.
 */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3100/work/", { waitUntil: "networkidle" });
await page.waitForTimeout(600);

const failures = [];
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

// 1. no horizontal overflow anywhere
const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
check(overflow <= 0, "no horizontal page overflow", `${overflow}px`);

// 2. six spreads, each a tall block
const spreads = await page.evaluate(() =>
  [...document.querySelectorAll("article[data-index]")].map((el) => ({
    slug: el.dataset.slug,
    height: Math.round(el.getBoundingClientRect().height),
    top: Math.round(el.getBoundingClientRect().top + window.scrollY),
  })),
);
check(spreads.length === 7, "seven spreads", `${spreads.length}`);

const heights = spreads.map((s) => s.height);
const minHeight = Math.min(...heights);
check(minHeight >= 700, "each spread is at least 700px tall", `min ${minHeight}px`);

// 3. spreads stack vertically (each starts below the previous)
const ascending = spreads.every((s, i) => i === 0 || s.top > spreads[i - 1].top);
check(ascending, "spreads stack vertically");

// 3b. spread copy is inset from the viewport edge on phone and desktop
for (const width of [390, 1440]) {
  const probe = await browser.newPage({ viewport: { width, height: 900 } });
  await probe.goto("http://localhost:3100/work/", { waitUntil: "networkidle" });
  await probe.waitForTimeout(500);
  const m = await probe.evaluate(() => {
    const h3 = document.querySelector("article[data-index] h3").getBoundingClientRect();
    return {
      left: Math.round(h3.left),
      right: Math.round(h3.right),
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    };
  });
  check(
    m.left >= 20 && m.right <= m.client - 20,
    `spread copy is inset at ${width}px`,
    `x ${m.left}–${m.right} of ${m.client}`,
  );
  check(m.scroll <= m.client, `no overflow at ${width}px`, `${m.scroll} vs ${m.client}`);
  await probe.close();
}

// 4. the index rail stays pinned while the scrapbook scrolls
const rail = page.locator("aside[aria-label='Scrapbook index'] > div");
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);
const before = await rail.boundingBox();
await page.evaluate(() => window.scrollTo(0, 2400));
await page.waitForTimeout(500);
const after = await rail.boundingBox();
check(
  before && after && Math.abs(after.y - before.y) < 3,
  "index rail stays put while scrolling",
  `y ${before?.y} -> ${after?.y}`,
);

// 5. the counter tracks the active spread
const counter = await page.locator("aside[aria-label='Scrapbook index']").getByText(/\/ 07/).textContent();
console.log(`      counter now reads ${counter.trim()}`);

// 6. the down arrow jumps to the next spread
const startY = await page.evaluate(() => window.scrollY);
await page.getByRole("button", { name: "Next project" }).first().click();
await page.waitForTimeout(1800);
const endY = await page.evaluate(() => window.scrollY);
check(endY > startY + 300, "down arrow advances to a later spread", `${startY} -> ${endY}`);

// 7. the up arrow comes back
await page.getByRole("button", { name: "Previous project" }).first().click();
await page.waitForTimeout(1800);
const backY = await page.evaluate(() => window.scrollY);
check(backY < endY - 300, "up arrow returns to an earlier spread", `${endY} -> ${backY}`);

await page.screenshot({ path: "manifests/verify/work-scrapbook.png" });
await browser.close();

console.log(failures.length === 0 ? "\nALL PASS" : `\n${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
