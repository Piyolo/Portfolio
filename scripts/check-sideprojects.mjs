/**
 * Side-project cards must be tappable on touch devices: the whole preview is
 * one link and the "open live" badge is visible without hover.
 */
import { chromium, devices } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

const BASE = process.env.SIDE_BASE ?? "http://localhost:3005";
console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const context = await browser.newContext({ ...devices["iPhone 13"] });
const page = await context.newPage();

const failures = [];
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

await page.goto(`${BASE}/work/`, { waitUntil: "networkidle" });
await page.evaluate(() => document.querySelector("#side-projects")?.scrollIntoView());
await page.waitForTimeout(800);

const links = page.locator('section#side-projects a[aria-label$="open live"]');
const count = await links.count();
check(count === 7, "seven project links", `${count}`);

const cards = [];
for (let i = 0; i < count; i++) {
  const link = links.nth(i);
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(120);
  cards.push(
    await link.evaluate((a) => {
      const badge = a.querySelector("span");
      const preview = a.parentElement.getBoundingClientRect();
      const box = a.getBoundingClientRect();
      const bs = getComputedStyle(badge);
      const hit = document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      return {
        name: a.getAttribute("aria-label"),
        covers:
          Math.abs(box.width - preview.width) < 2 &&
          Math.abs(box.height - preview.height) < 2 &&
          Math.abs(box.left - preview.left) < 2,
        opacity: Number(bs.opacity),
        hitLink: hit === a || a.contains(hit),
        tap: (() => {
          let hit = false;
          const handler = (e) => {
            e.preventDefault();
            hit = true;
          };
          a.addEventListener("click", handler);
          const r = a.getBoundingClientRect();
          const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          el?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
          a.removeEventListener("click", handler);
          return hit;
        })(),
      };
    }),
  );
}

check(cards.every((c) => c.covers), "each link covers its whole preview");
check(
  cards.every((c) => c.opacity === 1),
  "open live badges are visible without hover",
  cards.map((c) => c.opacity).join(","),
);
check(
  cards.every((c) => c.hitLink),
  "tapping the preview hits the link",
  cards.map((c) => `${c.name?.split(" — ")[0]}:${c.hitLink}`).join(", "),
);
check(cards.every((c) => c.tap), "every preview tap activates its link");

await links.first().scrollIntoViewIfNeeded();
await page.screenshot({ path: "manifests/review/sideprojects-mobile.png", fullPage: false });

await browser.close();
console.log(failures.length === 0 ? "\nALL PASS" : `\n${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
