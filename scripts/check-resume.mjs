/**
 * The résumé tab is global: every route shows it, it opens a paper panel with
 * a real download, and it never widens the page on a phone.
 */
import { chromium, devices } from "playwright";
import { launchOptions, describeBrowser } from "./browser.mjs";

const BASE = process.env.RESUME_BASE ?? "http://localhost:3005";
const ROUTES = ["/", "/about/", "/work/", "/contact/"];
console.log(`browser: ${describeBrowser()}`);

const browser = await chromium.launch(launchOptions());
const failures = [];
const check = (ok, label, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures.push(label);
};

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

for (const route of ROUTES) {
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const toggle = page.locator('button[aria-controls="resume-panel"]');
  const visible = await toggle.isVisible();
  check(visible, `${route} shows the résumé tab`);
  check(
    (await toggle.getAttribute("aria-expanded")) === "false",
    `${route} tab starts collapsed`,
  );
  const tabBox = await toggle.boundingBox();
  check(
    !!tabBox && tabBox.x >= 0 && tabBox.x + tabBox.width <= 60,
    `${route} tab hugs the left edge`,
    tabBox ? `x ${tabBox.x} w ${tabBox.width}` : "missing",
  );

  await toggle.click();
  const panel = page.getByRole("dialog", { name: "Résumé download" });
  await panel.waitFor({ state: "visible", timeout: 2000 });
  const pdfLink = panel.getByRole("link", { name: "Download PDF" });
  const docxLink = panel.getByRole("link", { name: "Download DOCX" });
  check(
    (await toggle.getAttribute("aria-expanded")) === "true",
    `${route} tab expands the panel`,
  );
  check(
    (await pdfLink.getAttribute("download")) === "Piolo-Mangilog-Resume.pdf",
    `${route} link downloads the PDF`,
  );
  check(
    (await docxLink.getAttribute("download")) === "Piolo-Mangilog-Resume.docx",
    `${route} link downloads the DOCX`,
  );

  for (const [link, mime, label] of [
    [pdfLink, "pdf", "PDF"],
    [docxLink, "wordprocessingml", "DOCX"],
  ]) {
    const response = await page.request.get(`${BASE}${await link.getAttribute("href")}`);
    check(
      response.status() === 200 && (response.headers()["content-type"] ?? "").includes(mime),
      `${route} résumé ${label} file is served`,
      `${response.status()} ${response.headers()["content-type"]}`,
    );
  }

  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  check(
    (await toggle.getAttribute("aria-expanded")) === "false",
    `${route} Escape closes the panel`,
  );
}

await page.goto(`${BASE}/contact/`, { waitUntil: "networkidle" });
const topPdf = page.locator('main a[download="Piolo-Mangilog-Resume.pdf"]');
const topDocx = page.locator('main a[download="Piolo-Mangilog-Resume.docx"]');
check(
  (await topPdf.isVisible()) && (await topDocx.isVisible()),
  "contact page offers both résumé downloads",
);
const topBox = await topPdf.boundingBox();
const headingBox = await page.getByRole("heading", { level: 1 }).boundingBox();
check(
  !!topBox && !!headingBox && topBox.y < headingBox.y,
  "contact résumé downloads sit above the hero heading",
  topBox && headingBox ? `downloads y ${topBox.y}, heading y ${headingBox.y}` : "missing",
);
await page.locator('button[aria-controls="resume-panel"]').click();
const panel = page.getByRole("dialog", { name: "Résumé download" });
const panelBox = await panel.boundingBox();
check(
  !!panelBox && panelBox.x >= 0 && panelBox.x + panelBox.width <= 1440,
  "desktop panel fits the viewport",
  panelBox ? `x ${panelBox.x} w ${panelBox.width}` : "missing",
);
await page.waitForTimeout(450);
await page.screenshot({ path: "manifests/review/resume-tab-desktop.png" });
await page.keyboard.press("Escape");
await page.close();

// ---- phone ----
const context = await browser.newContext({ ...devices["iPhone 13"] });
const phone = await context.newPage();
await phone.goto(`${BASE}/`, { waitUntil: "networkidle" });
await phone.waitForTimeout(400);
const phoneToggle = phone.locator('button[aria-controls="resume-panel"]');
await phoneToggle.click();
await phone.waitForTimeout(400);
const sizes = await phone.evaluate(() => ({
  inner: innerWidth,
  client: document.documentElement.clientWidth,
  scroll: document.documentElement.scrollWidth,
}));
check(
  sizes.scroll <= sizes.client,
  "phone layout does not overflow with the tab open",
  JSON.stringify(sizes),
);
const phonePanel = await phone.getByRole("dialog", { name: "Résumé download" }).boundingBox();
check(
  !!phonePanel && phonePanel.x >= 0 && phonePanel.x + phonePanel.width <= sizes.client + 1,
  "phone panel fits the viewport",
  phonePanel ? `x ${phonePanel.x} w ${phonePanel.width}` : "missing",
);

// The tab must live in the page gutter, not on top of body copy.
const tabBox = await phone.locator('button[aria-controls="resume-panel"]').boundingBox();
const heroBox = await phone.getByRole("heading", { level: 1 }).boundingBox();
check(
  !!tabBox && !!heroBox && tabBox.x + tabBox.width <= heroBox.x,
  "phone tab stays out of the content column",
  tabBox && heroBox ? `tab ends ${tabBox.x + tabBox.width}, copy starts ${heroBox.x}` : "missing",
);
await phone.screenshot({ path: "manifests/review/resume-tab-mobile.png" });
await context.close();

await browser.close();
console.log(failures.length === 0 ? "\nALL PASS" : `\n${failures.length} FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
