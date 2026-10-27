/**
 * Assert the paper portrait behaves like loose paper:
 *
 * 1. A single hover point frees only the shard under the cursor (piece by
 *    piece, not one global radial push).
 * 2. A sweep frees more pieces, each one flying a clearly visible distance
 *    away from the cursor — not the old ~35 px nudge.
 * 3. Every piece stays on screen and stays displaced after the pointer
 *    leaves; nothing fades out.
 * 4. A real click anywhere on the collage gathers every piece back.
 */
import { chromium } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

const BASE = process.env.PORTRAIT_BASE ?? "http://localhost:3100";
const MIN_FLIGHT_PX = 60;
const MIN_PER_PIECE_PX = 40;
const REST_TOLERANCE_PX = 14;

console.log(`browser: ${describeBrowser()}`);
console.log(`base: ${BASE}`);

const browser = await chromium.launch(launchOptions());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.locator("#what-i-do").scrollIntoViewIfNeeded();
await page.waitForTimeout(900);

const portrait = page.getByRole("img", {
  name: /collage portrait cut into torn paper shards/i,
});
const box = await portrait.boundingBox();
if (!box) throw new Error("Could not locate the paper portrait");

const read = () =>
  portrait.evaluate((el) =>
    [...el.querySelectorAll("[data-paper-shard]")].map((node) => {
      const computed = getComputedStyle(node);
      const matrix = new DOMMatrixReadOnly(
        computed.transform === "none" ? "matrix(1, 0, 0, 1, 0, 0)" : computed.transform,
      );
      const rect = node.getBoundingClientRect();
      return {
        x: matrix.m41,
        y: matrix.m42,
        flown: node.hasAttribute("data-flown"),
        opacity: Number(computed.opacity),
        visible: rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight,
      };
    }),
  );

const shiftsFrom = (baseline, state) =>
  state.map((p, i) => Math.hypot(p.x - baseline[i].x, p.y - baseline[i].y));

await page.mouse.move(5, 5);
await page.waitForTimeout(400);
const initial = await read();

// One deliberate hover point — exactly the piece under the cursor should go.
await page.mouse.move(box.x + box.width * 0.32, box.y + box.height * 0.3, {
  steps: 1,
});
await page.waitForTimeout(750);
const single = await read();
const singleTriggered = single.filter((s) => s.flown).length;
console.log(`pieces freed by one hover point: ${singleTriggered} / ${single.length}`);

// Sweep along a few rows to free roughly half the collage — each piece only
// leaves when the cursor actually crosses it.
await page.mouse.move(box.x + box.width * 0.78, box.y + box.height * 0.32, {
  steps: 26,
});
await page.waitForTimeout(500);
for (const row of [0.62, 0.8]) {
  await page.mouse.move(box.x + box.width * 0.22, box.y + box.height * row, {
    steps: 4,
  });
  await page.mouse.move(box.x + box.width * 0.78, box.y + box.height * row, {
    steps: 26,
  });
}
await page.waitForTimeout(900);
const scattered = await read();
const scatteredShifts = shiftsFrom(initial, scattered);
const flown = scattered.filter((s) => s.flown);
const flownShifts = scattered
  .map((p, i) => (p.flown ? scatteredShifts[i] : 0))
  .filter((value) => value > 0);
const maxFlight = Math.max(...flownShifts);
const minFlight = Math.min(...flownShifts);
const allVisible = scattered.every((s) => s.visible && s.opacity > 0.5);
console.log(`pieces flown after sweep: ${flown.length} / ${scattered.length}`);
console.log(`flight distance: ${minFlight.toFixed(1)}px – ${maxFlight.toFixed(1)}px`);
console.log(`all pieces visible: ${allVisible}`);

await page.screenshot({
  path: "manifests/port5-final/portrait-scatter.png",
  clip: {
    x: Math.max(0, box.x - 40),
    y: Math.max(0, box.y - 40),
    width: Math.min(page.viewportSize().width, box.width + 80),
    height: Math.min(page.viewportSize().height, box.height + 80),
  },
});

// Leave the portrait: the scattered pieces must stay where they landed.
await page.mouse.move(5, 5);
await page.waitForTimeout(900);
const left = await read();
const leftShifts = shiftsFrom(initial, left);
const stillFlown = left.filter((s) => s.flown).length;
const stillDisplaced = left.filter(
  (s, i) => s.flown && leftShifts[i] >= MIN_PER_PIECE_PX * 0.6,
).length;
console.log(`still flown after pointer leave: ${stillFlown} / ${flown.length}`);
console.log(`still displaced after pointer leave: ${stillDisplaced} / ${flown.length}`);

// A real click anywhere on the collage gathers every piece back.
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
await page.waitForTimeout(1100);
const returned = await read();
const returnError = Math.max(
  ...returned.map((p, i) => Math.hypot(p.x - initial[i].x, p.y - initial[i].y)),
);
const stillFlownAfterClick = returned.filter((s) => s.flown).length;
console.log(`return error after click: ${returnError.toFixed(1)}px`);
console.log(`pieces still flown after click: ${stillFlownAfterClick}`);

await browser.close();

const failures = [];
if (singleTriggered < 1 || singleTriggered > 3) {
  failures.push(`a single hover point freed ${singleTriggered} pieces (expected 1–3)`);
}
if (flown.length <= singleTriggered) {
  failures.push(`sweeping freed only ${flown.length} pieces — not piece by piece`);
}
if (flown.length >= scattered.length) {
  failures.push("the sweep freed every piece at once instead of individually");
}
if (maxFlight < MIN_FLIGHT_PX) {
  failures.push(`longest flight is only ${maxFlight.toFixed(1)}px (expected ≥ ${MIN_FLIGHT_PX}px)`);
}
if (minFlight < MIN_PER_PIECE_PX) {
  failures.push(`shortest flight is only ${minFlight.toFixed(1)}px (expected ≥ ${MIN_PER_PIECE_PX}px)`);
}
if (!allVisible) {
  failures.push("some pieces left the screen or became invisible");
}
if (stillFlown !== flown.length || stillDisplaced !== flown.length) {
  failures.push("pieces moved back on their own after the pointer left");
}
if (stillFlownAfterClick !== 0) {
  failures.push(`click did not gather every piece (${stillFlownAfterClick} still out)`);
}
if (returnError > REST_TOLERANCE_PX) {
  failures.push(`pieces did not fully reassemble after click (${returnError.toFixed(1)}px off)`);
}

if (failures.length) {
  for (const failure of failures) console.error(`FAIL - ${failure}`);
  process.exit(1);
}
console.log("PASS - pieces fly away individually, stay put, and reassemble on click");
