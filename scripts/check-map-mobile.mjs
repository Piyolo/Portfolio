/**
 * Mobile regression probe for the contact map: scrolling the location band
 * into view must never widen the layout viewport or overflow horizontally.
 */
import { chromium, devices } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

const BASE = process.env.MAP_BASE ?? "http://localhost:3005";
const iPhone = devices["iPhone 13"];

console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const context = await browser.newContext({ ...iPhone });
const page = await context.newPage();

const failures = [];
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

const widths = () =>
  page.evaluate(() => ({
    inner: window.innerWidth,
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    visual: window.visualViewport?.width ?? null,
    scale: window.visualViewport?.scale ?? null,
  }));

await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
await page.waitForTimeout(400);

const before = await widths();
console.log("before scroll:", before);
check(before.scroll <= before.client, "no overflow before map mounts", JSON.stringify(before));

await page.getByText("fig. 04 — the archipelago").scrollIntoViewIfNeeded();
await page.waitForTimeout(1800);

const after = await widths();
console.log("after scroll:", after);
check(
  after.scroll <= after.client,
  "no horizontal overflow after map mounts",
  `scroll ${after.scroll} vs client ${after.client}`,
);
check(
  after.inner === after.client,
  "layout viewport stays at device width",
  `inner ${after.inner} vs client ${after.client}`,
);

const wide = await page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  return [...document.querySelectorAll("body *")]
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        cls: (el.getAttribute("class") ?? "").slice(0, 90),
        left: Math.round(r.left),
        right: Math.round(r.right),
        width: Math.round(r.width),
      };
    })
    .filter((e) => e.right > vw + 1 && e.width > 0)
    .slice(0, 12);
});
if (wide.length) console.log("overflowing elements:", wide);
check(wide.length === 0, "no element extends past the viewport", `${wide.length} offenders`);

// Key content stays inside the viewport.
const heading = await page.getByRole("heading", { name: "A small pin on a big map." }).boundingBox();
const hamburger = await page.getByRole("button", { name: /menu/i }).boundingBox();
const vw = after.client;
check(
  !!heading && heading.x >= 0 && heading.x + heading.width <= vw + 1,
  "location heading fits inside the viewport",
  heading ? `x ${heading.x} w ${heading.width}` : "missing",
);
check(
  !!hamburger && hamburger.x >= 0 && hamburger.x + hamburger.width <= vw + 1,
  "mobile menu button fits inside the viewport",
  hamburger ? `x ${hamburger.x} w ${hamburger.width}` : "missing",
);

await page.screenshot({ path: "manifests/review/map-mobile.png", fullPage: false });

await browser.close();
console.log(failures.length === 0 ? "\nALL PASS" : `\n${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
