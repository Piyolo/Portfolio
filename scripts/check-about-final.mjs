import { launchOptions } from "./browser.mjs";
import { chromium, devices } from "playwright";

const url = "http://localhost:3100/about/";
const browser = await chromium.launch(launchOptions());
const results = [];

for (const [label, vp] of [
  ["desktop", { width: 1440, height: 900 }],
  ["tablet", { width: 768, height: 1024 }],
  ["mobile", devices["iPhone 13"].viewport],
]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);

  const roles = await page.$$eval("#experience h3", (hs) => hs.map((h) => h.textContent.trim()));
  const mentionsFullStackIbajay = await page.evaluate(() =>
    /full[- ]stack developer[\s\S]{0,80}ibajay/i.test(document.body.innerText)
  );

  // settle the reveal: scroll the strip into view, wait out the transition
  await page.evaluate(() => {
    const strip = [...document.querySelectorAll("span")].find((e) =>
      e.textContent.trim().startsWith("currently")
    );
    strip.scrollIntoView({ block: "center" });
  });
  await page.waitForTimeout(1600);

  const data = await page.evaluate(() => {
    const strip = [...document.querySelectorAll("span")].find((e) =>
      e.textContent.trim().startsWith("currently")
    );
    const row = strip.parentElement;
    const chips = [...row.children];
    const chipBottom = Math.max(...chips.map((c) => c.getBoundingClientRect().bottom));
    const exp = document.querySelector("#experience");
    const torn = exp.querySelector("svg[class*='absolute']");
    return {
      chips: chips.map((c) => c.textContent.trim().replace(/\s+/g, " ")),
      chipBottom: Math.round(chipBottom * 100) / 100,
      tornTop: Math.round(torn.getBoundingClientRect().top * 100) / 100,
      expTop: Math.round(exp.getBoundingClientRect().top * 100) / 100,
      clear: Math.round((torn.getBoundingClientRect().top - chipBottom) * 100) / 100,
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    };
  });

  const file = `manifests/review/about-final-${label}.png`;
  await page.screenshot({ path: file });
  results.push({ label, roles, mentionsFullStackIbajay, ...data, shot: file });
  await ctx.close();
}

console.log(JSON.stringify(results, null, 2));
await browser.close();
