/** Check that a skill sticker is pulled toward the cursor. */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3100/", { waitUntil: "networkidle" });
await page.evaluate(() => document.getElementById("skills").scrollIntoView());
await page.waitForTimeout(1200);

const board = page.locator("#skills div.relative.mt-10").first();
const sticker = board.locator("> div").first();
const box = await sticker.boundingBox();
console.log("sticker box:", JSON.stringify(box));

const before = await sticker.evaluate((el) => getComputedStyle(el).transform);
console.log("transform before:", before);

// Park the cursor just outside the board, then move it onto the sticker.
await page.mouse.move(box.x - 200, box.y + box.height / 2);
await page.waitForTimeout(300);
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 });
await page.waitForTimeout(500);

const after = await sticker.evaluate((el) => getComputedStyle(el).transform);
console.log("transform after: ", after);

const changed = before !== after;
console.log(changed ? "PASS - sticker was pulled toward the cursor" : "FAIL - sticker did not move");

await browser.close();
process.exit(changed ? 0 : 1);
