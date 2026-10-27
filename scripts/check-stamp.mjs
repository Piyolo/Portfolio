/** Check that hovering a stamp zone commits an ink impression. */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3100/", { waitUntil: "networkidle" });

const zones = await page.evaluate(() =>
  [...document.querySelectorAll("[data-stamp]")].map((el) => el.getAttribute("data-stamp")),
);
console.log("zones found:", JSON.stringify(zones));

const zone = page.locator("[data-stamp='SHIPPED']").first();
const box = await zone.boundingBox();
console.log("zone box:", JSON.stringify(box));

await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 8 });
await page.waitForTimeout(900);

const count = await page.locator("[data-stamp-impression]").count();
console.log("impressions after dwell:", count);

await page.screenshot({ path: "manifests/verify/stamp-hover.png" });

await browser.close();
console.log(count > 0 ? "PASS - an impression was committed" : "FAIL - no impression");
process.exit(count > 0 ? 0 : 1);
