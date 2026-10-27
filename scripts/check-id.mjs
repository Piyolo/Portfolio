/** Assert the ID photo shows the full square portrait and the card never clips. */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

const VIEWPORTS = [
  { width: 1440, height: 674 },
  { width: 1280, height: 900 },
];

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
let failed = false;

for (const viewport of VIEWPORTS) {
  const page = await browser.newPage({ viewport });
  await page.goto("http://localhost:3100/about/", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);

  const card = page.locator("[data-id-card]");
  const frame = page.locator("[data-photo-frame]");
  const cardBox = await card.boundingBox();
  const frameBox = await frame.boundingBox();
  if (!cardBox || !frameBox) throw new Error("Could not measure the ID card");

  const ratio = frameBox.width / frameBox.height;
  const entryBottom = cardBox.y + cardBox.height;
  console.log(
    `${viewport.width}x${viewport.height} entry: card ${cardBox.width.toFixed(0)}x${cardBox.height.toFixed(0)}, photo ratio ${ratio.toFixed(2)}, bottom ${entryBottom.toFixed(0)}`,
  );

  if (ratio < 0.92 || ratio > 1.08) {
    console.error("FAIL - the photo frame is not square, so the outfit is cropped");
    failed = true;
  }
  if (cardBox.y < 0 || entryBottom > viewport.height) {
    console.error("FAIL - the ID is clipped when the page opens");
    failed = true;
  }

  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(400);
  const pinnedBox = await card.boundingBox();
  if (!pinnedBox) throw new Error("Could not measure the pinned ID");
  const pinnedBottom = pinnedBox.y + pinnedBox.height;
  console.log(
    `${viewport.width}x${viewport.height} pinned: top ${pinnedBox.y.toFixed(0)}, bottom ${pinnedBottom.toFixed(0)}`,
  );
  if (pinnedBox.y < 0 || pinnedBottom > viewport.height) {
    console.error("FAIL - the ID is clipped while pinned");
    failed = true;
  }

  await page.screenshot({
    path: `manifests/port5-final/id-${viewport.width}x${viewport.height}.png`,
    fullPage: false,
  });
  await page.close();
}

await browser.close();
if (failed) process.exit(1);
console.log("PASS - full portrait is visible and the ID stays inside the viewport");
