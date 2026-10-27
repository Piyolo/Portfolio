# Side-project preview capture

Every side-project card on the work page plays a short recorded preview
(`public/showcase/personal/<slug>.webm`) instead of a frozen screenshot.
Posters are the pre-existing `.jpg` screenshots — do not delete them.

## Usage

```bash
npm run capture                  # the six scroll sites (~1 min each, headed Chrome)
node scripts/capture/tape04.mjs  # the game separately (needs a trusted START click)
node scripts/capture/capture.mjs vanta   # recapture one site by slug
```

## Size pass

Raw recordings can run long (a `networkidle`-caping load burns video) and
heavy, so every capture is finished by a trim + encode that keeps the head —
hero, load, scroll-through — and caps duration at 12 s at ≈480 kbps:

```bash
# for each webm in public/showcase/personal (two-pass vp8):
ffmpeg -y -i in.webm -t 12 -an -c:v libvpx -b:v 480k -r 24 \
  -deadline good -cpu-used 2 -pass 1 -passlogfile <tmp>/pl -f null NUL
ffmpeg -y -i in.webm -t 12 -an -c:v libvpx -b:v 480k -r 24 \
  -deadline good -cpu-used 2 -pass 2 -passlogfile <tmp>/pl out.webm
```

Target: ≤ ~700 KB each (≈ 4 MB total).

## Requirements

- `playwright` (devDependency) — no browser download needed; the scripts reuse
  the system Google Chrome via `scripts/browser.mjs` (falls back to a cached
  Playwright Chromium).
- Network access to the seven live sites.

## Notes

- Recordings are 640×400 webm at 24 fps, no audio, trimmed to ≤ 12 s and
  encoded ≈480 kbps by the size pass below.
- A capture under 100 KB is flagged as suspicious: the page probably never
  rendered. Re-run that site alone with the slug argument.
- TAPE 04 pointer-lock needs the automated click to land; if the game never
  starts the title-screen frame is still a usable preview.
- The `public/showcase/personal/.tmp/` staging directory is recording
  scratch — it must never be committed (git-ignored).
