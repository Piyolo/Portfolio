/**
 * Shared browser resolution for the dev scripts.
 *
 * Prefers the system Google Chrome (real GPU, current build) and falls back
 * to the newest Chromium already in the local Playwright cache, so nothing
 * here needs a 150 MB browser download.
 */
import { existsSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    path.join(os.homedir(), "AppData", "Local", "Google", "Chrome", "Application", "chrome.exe"),
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

export function findChromium() {
  const root = path.join(os.homedir(), "AppData", "Local", "ms-playwright");
  if (!existsSync(root)) return undefined;
  const builds = readdirSync(root)
    .filter((d) => d.startsWith("chromium-"))
    .sort()
    .reverse();
  for (const build of builds) {
    for (const rel of ["chrome-win64/chrome.exe", "chrome-win/chrome.exe"]) {
      const exe = path.join(root, build, rel);
      if (existsSync(exe)) return exe;
    }
  }
  return undefined;
}

/** Playwright `launch()` options pointing at the best available browser. */
export function launchOptions(extra = {}) {
  const exe = findChrome() ?? findChromium();
  return exe ? { ...extra, executablePath: exe } : { ...extra };
}

export function describeBrowser() {
  return findChrome() ?? findChromium() ?? "playwright bundled default";
}
