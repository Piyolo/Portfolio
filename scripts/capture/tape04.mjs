/**
 * TAPE 04 — the one side project that is a game, so it gets gameplay in its
 * preview rather than a scroll-through.
 *
 * The capture plays for real: a genuine click starts the run (pointer lock
 * needs a trusted user gesture), then a scripted WASD patrol with mouse-look
 * heads into the level while the screen is recorded.
 */
import { chromium } from "playwright";
import { mkdir, rename, stat } from "node:fs/promises";
import path from "node:path";
import { VIDEO_SIZE } from "./sites.mjs";
import { launchOptions } from "../browser.mjs";

const OUT = path.resolve("public/showcase/personal");
const URL = "https://tape04.vercel.app/";
const SLUG = "tape04";

async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(path.join(OUT, ".tmp"), { recursive: true });

  const failed = [];

  const browser = await chromium.launch(launchOptions({ headless: false }));
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: path.join(OUT, ".tmp"), size: VIDEO_SIZE },
  });
  const page = await context.newPage();

  try {
    try {
      await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });
    } catch {
      // idle may never settle on a WebGL game — proceed once domcontentloaded
    }
    await page.waitForTimeout(1800);

    // A trusted click is what unlocks requestPointerLock. Try the known id,
    // then any button labelled START, then just begin — if the run never
    // starts the title screen frame is still a valid preview.
    const started = await page
      .click("#startBtn", { timeout: 2000 })
      .catch(() => page.click("text=/\\bstart\\b/i", { timeout: 2000 }))
      .catch(() => false);
    if (started !== false) {
      console.log("game started");
    } else {
      console.warn("no start control found — capturing the title screen");
    }
    await page.waitForTimeout(2000);

    const keys = ["KeyW", "KeyA", "KeyS", "KeyD"];
    for (let i = 0; i < 12; i++) {
      const key = keys[i % keys.length];
      await page.keyboard.down(key);
      await page.mouse.move(
        640 + Math.sin(i / 2) * 260,
        400 + Math.cos(i / 2) * 90,
        { steps: 10 },
      );
      await page.waitForTimeout(750);
      await page.keyboard.up(key);
    }
  } catch (err) {
    console.error("FAILED tape04:", err.message);
    failed.push(SLUG);
  }

  const video = page.video();
  await page.close();
  await context.close();
  try {
    const tmp = await video.path();
    await rename(tmp, path.join(OUT, `${SLUG}.webm`));
    const kb = Math.round((await stat(path.join(OUT, `${SLUG}.webm`))).size / 1024);
    console.log(`captured ${SLUG}  (${kb} KB)`);
    if (kb < 100) {
      console.warn(`  !! ${SLUG} is suspiciously small`);
      failed.push(SLUG);
    }
  } catch (err) {
    console.error("FAILED tape04 finalize:", err.message);
    failed.push(SLUG);
  }

  await browser.close();
  if (failed.length) process.exit(1);
}

main();
