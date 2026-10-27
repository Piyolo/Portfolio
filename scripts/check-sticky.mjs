/** Quick check that the page-one ID badge stays pinned while the page scrolls. */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3100/", { waitUntil: "networkidle" });

const before = await page.locator("[data-id-card]").boundingBox();
await page.evaluate(() => window.scrollTo(0, 2000));
await page.waitForTimeout(500);
const after = await page.locator("[data-id-card]").boundingBox();
const scrollY = await page.evaluate(() => window.scrollY);

console.log("scrollY =", scrollY);
console.log("before  =", JSON.stringify(before));
console.log("after   =", JSON.stringify(after));
const delta = after.y - before.y;
console.log("deltaY  =", delta.toFixed(1));
console.log(Math.abs(delta) < 4 ? "PASS - badge is pinned" : "FAIL - badge scrolled away");

await browser.close();
process.exit(Math.abs(delta) < 4 ? 0 : 1);
