/** Assert the zoom controls work through real pointer events. */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3100/contact/", { waitUntil: "networkidle" });
await page.getByText("fig. 04 — the archipelago").scrollIntoViewIfNeeded();

const map = page.getByRole("img", { name: /interactive 3d map/i });
await map.waitFor({ state: "visible", timeout: 15000 });
await page.locator("canvas").waitFor({ state: "visible", timeout: 15000 });
await page.waitForTimeout(900);

if ((await page.getByText("I am here · Ibajay").count()) !== 1) {
  console.error('FAIL - marker label is not "I am here · Ibajay"');
  await browser.close();
  process.exit(1);
}

const zoomIn = page.getByRole("button", { name: "Zoom in" });
const zoomOut = page.getByRole("button", { name: "Zoom out" });
const mapClassBefore = await map.getAttribute("class");

await zoomIn.click();
await page.waitForTimeout(300);
const afterZoomIn = await map.getAttribute("data-zoom");
const mapClassAfter = await map.getAttribute("class");

await page.screenshot({
  path: "manifests/port5-final/map-zoomed.png",
  fullPage: false,
});

await zoomOut.click();
await page.waitForTimeout(300);
const afterZoomOut = await map.getAttribute("data-zoom");

console.log(
  `zoom in: ${afterZoomIn}, zoom out: ${afterZoomOut}, map cursor stable: ${mapClassBefore === mapClassAfter}`,
);
await browser.close();

if (afterZoomIn !== "1.2") {
  console.error("FAIL - clicking Zoom in did not change the camera zoom");
  process.exit(1);
}
if (afterZoomOut !== "1") {
  console.error("FAIL - clicking Zoom out did not restore the camera zoom");
  process.exit(1);
}
if (mapClassBefore !== mapClassAfter) {
  console.error("FAIL - a zoom click was captured as a map drag");
  process.exit(1);
}
console.log("PASS - zoom controls update the map");
