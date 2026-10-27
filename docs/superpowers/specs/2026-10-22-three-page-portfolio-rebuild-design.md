# Three-Page Portfolio Rebuild — Design Spec

**Date:** 2026-10-22
**Project:** `Work/Portfolio/port3` (copy of `Work/Portfolio/port2`)
**Branch:** `feature/three-page-rebuild`
**Status:** Approved for implementation planning

---

## 1. Goal

Split the single-page portfolio into three purpose-built pages, fix the horizontal
scroll-jacking in the work showcase, make the side projects feel alive with real
animated previews, and turn page 1 into something a visitor can actually *play with*.

The design language does not change. The collage/paper aesthetic, the colour
tokens, the fonts, and the `CollageKit` component vocabulary all carry over.

---

## 2. Constraints

- `port2` is the untouched backup. **All work happens in `port3`.**
- Stack is unchanged: Next.js 14 App Router, `output: "export"` (fully static),
  Tailwind, Framer Motion, Lenis, three.js.
- `NEXT_BASE_PATH` support (GitHub Pages sub-path hosting) must keep working.
- No new runtime dependencies except `playwright` as a **devDependency** (capture
  pipeline only — never shipped to the browser).
- Everything must work on a phone. No hover-only affordances carry meaning.
- `prefers-reduced-motion` is respected everywhere.

---

## 3. Architecture

### 3.1 Routes

| Route | Page | Purpose |
|---|---|---|
| `/` | **About** | Who he is, what he does, skills, experience. Carries the cursor toy. |
| `/work/` | **Work** | The scrapbook (6 shipped projects) + side projects (7 experiments). |
| `/contact/` | **Contact** | Channels, form, availability. Deliberately spacious. |

`trailingSlash: true` is added to `next.config.mjs` so the static export emits
`out/work/index.html` and `out/contact/index.html` — resolves cleanly on GitHub
Pages, Netlify, Vercel, and plain nginx.

### 3.2 Shared shell

`app/layout.tsx` keeps the font setup, metadata, and JSON-LD. It gains:
- per-route `metadata` (title + description per page),
- the `GrainOverlay` (moved up from `app/page.tsx` so it covers all pages),
- the skip link, rewritten to point at `#main`.

`app/sitemap.ts` and `app/robots.ts` are updated to emit the three URLs.
`app/not-found.tsx` gets links to all three routes.

### 3.3 Navigation

`components/Nav.tsx` becomes route-based:
- links: `/` (About), `/work/` (Work), `/contact/` (Contact),
- `usePathname()` drives the active state instead of an `IntersectionObserver`,
- the washi-tape scroll-progress strip stays, but is per-page,
- the mobile menu becomes a route menu,
- the "Contact" CTA button becomes a `Link` to `/contact/` and only renders as a
  filled button on non-contact pages.

`components/Footer.tsx` becomes route-aware: it links to all three routes instead
of in-page anchors.

### 3.4 Shared components that survive unchanged

- `components/collage/CollageKit.tsx` — `Tape`, `Polaroid`, `Sticker`, `Pin`,
  `Doodle`, `TornEdge`, `Zigzag`, `CutoutArt`, `GrainOverlay`
- `components/collage/ScrapField.tsx` — floating paper-scraps background
- `components/work/ProjectVisual.tsx` — the hand-built app mockups
- `components/showcase/IbajayShowcase.tsx`, `components/showcase/mocks.tsx`
- `components/Eyebrow.tsx`, `components/Reveal.tsx`
- `lib/data.ts` (extended), `lib/work.ts`, `lib/color.ts`, `lib/useTypewriter.ts`

`components/three/FixedScene.tsx` is **deleted** — it is dead code, not imported
by any page.

---

## 4. Page 1 — About (`/`)

### 4.1 Layout shell

A two-column grid that runs from the very top of the page.

```
┌──────────────────────────────────────────────────────────────┐
│ NAV                                                          │
├────────────────────┬─────────────────────────────────────────┤
│ STICKY RAIL        │ SCROLLING COLUMN                        │
│ (position: sticky  │                                         │
│  top: 5.5rem)      │  ● Hero statement                       │
│                    │  ● About me                             │
│  ┌──────────────┐  │  ● What I Do                            │
│  │  ID BADGE    │  │  ● Skills (magnetic sticker board)      │
│  │  [photo]     │  │  ● Experience                          │
│  │  NAME        │  │  ● Milestones (pinned polaroids)        │
│  │  ROLE        │  │                                         │
│  │  ID NO.      │  │                                         │
│  │  STATUS      │  │                                         │
│  └──────────────┘  │                                         │
│  · availability    │                                         │
│  · quick links     │                                         │
│  · copy email      │                                         │
└────────────────────┴─────────────────────────────────────────┘
```

- Desktop (`lg+`): rail is `w-[360px]` sticky, column is fluid.
- Tablet (`md`): rail narrows to `w-[300px]`.
- Mobile (`<md`): the rail un-stacks into a normal block at the top of the
  column and the sticky behaviour is dropped. The badge becomes a horizontal
  card (photo left, details right) so it does not eat the whole first screen.

The rail is `position: sticky` inside a grid column, so it pins while the right
column scrolls — the badge never leaves the viewport.

### 4.2 Hero (reworked)

Keeps the existing content — status sticker, display headline
(`REAL SYSTEMS. / REAL USERS. / BUILT TO LAST.`), sub-copy, two CTAs, proof tags,
and the typed `Receipt` scrap — but is restructured for the narrower column:

- The large photo polaroid is **removed** (the photo now lives in the badge).
- The receipt scrap and the `CutoutArt` print stay as floating scraps.
- CTAs become route links: "See my work" → `/work/`, "Get in touch" → `/contact/`.
- The headline steps down from `text-[9vw]` to a `clamp()` scale so it fits the
  column at every breakpoint.

### 4.3 About me (existing content, restyled)

`components/About.tsx` → `components/about/AboutMe.tsx`. Content unchanged:
bio paragraphs, the education card, the `currently →` strip. The old floating
masked-photo polaroid is removed from here and moves to the What I Do band as a
small secondary print.

### 4.4 What I Do (new)

`components/about/WhatIDo.tsx`. Three capability columns, each with an icon, a
one-line description, and two concrete proof points pulled from real shipped work.

| Column | Icon | Proof points |
|---|---|---|
| **Mobile Apps** | Smartphone | iSkolar (DOST Region VI scholars) · IbajayEats customer + vendor apps |
| **ML & Computer Vision** | ScanEye | BlindSpot on-device detection · FRS DTR attendance |
| **Full-Stack Systems** | Layers | IbajayEats API + admin console · Procurement (DOST Aklan) |

Each column carries a small numbered tag (`01`, `02`, `03`) that is also a
stamp zone.

Layout: 3 columns on `lg`, stacked to 1 on mobile with a torn-paper divider
between them.

### 4.5 The paper-cut portrait (new)

`components/about/PaperPortrait.tsx`. A stylized portrait built **entirely in
SVG from one source image** — no new bitmap assets beyond the photo itself.

Technique:
1. The portrait area is divided into an irregular tessellation — a jittered
   grid (roughly 6 columns × 8 rows) where neighbouring cells share jittered
   edge midpoints, so the shards tile perfectly.
2. Each shard renders the source photo, clipped to its polygon, then offset by
   3–6 px in a random direction with a paper drop-shadow — the shards read as
   physical pieces of torn paper laid on top of each other.
3. Two or three washi-tape pieces are pinned across random shard joints.
4. A kraft-paper backing sheet sits behind the whole composition.

Motion: **pure idle float.** Each shard has an independent CSS animation of
±3 px translate and ±0.4° rotate, with a per-shard duration (7–11 s) and delay,
so the composition breathes continuously. There is deliberately **no hover
response and no scroll response** — the brief for this element is "creative and
playful but not cursor or scroll driven".

Source image: **`public/photos/portrait-cut.jpg`** — a palm-tree selfie (safari
hat, gold sunglasses, shell necklace) at 1200×1600. It is deliberately a
*different* photo from the professional ID portrait, so the two treatments on
page 1 read as two sides of the same person. The hat brim and the sunglasses
become two bold geometric shapes once the paper slices land, and the palm
fronds turn into collage texture rather than noise.

Prepared from the 3888×5184 original by `scripts/prepare-photos.ps1`, which
normalises EXIF orientation, downscales, and re-encodes.

### 4.6 Skills board (existing, upgraded)

`components/Skills.tsx` → `components/skills/SkillsBoard.tsx`.

The 16 die-cut brand stickers keep their current behaviour: jittered scatter
layout (recomputed client-side, no hydration mismatch), drag with
`dragConstraints`, the `.sticker-cut` kiss-cut halo, the `psst — drag the
stickers around` note.

**New: magnetic hover.** A single `pointermove` listener on the board tracks the
cursor. Each sticker computes the distance from its own centre to the cursor; if
that distance is under a 150 px radius, the sticker is pulled toward the cursor
by up to 26 px (linearly scaled by proximity) and rotates up to ~6° in the
direction of the pull. The pull is applied through a per-sticker
`useMotionValue` + `useSpring` so it is smooth and never fights the existing
drag transform.

- Magnet is disabled while a sticker is being dragged.
- Magnet is disabled entirely on coarse pointers (no hover on touch).
- Under `prefers-reduced-motion` the magnet is off.

### 4.7 Experience (existing, restyled)

`components/Experience.tsx` → `components/about/Experience.tsx`. Content unchanged:
two roles with bullets, plus the certifications list.

**Real photographs are added to the DOST entry.** The section is currently all
text and app mockups, which is the weakest part of the current site — nothing
in it proves the work happened. The DOST Aklan role gets two photographs, used
**full-frame, uncropped**, as polaroids in the collage idiom:

- `public/photos/experience-dost-office.jpg` — the DOST office during
  orientation: rows of laptops, the team working.
- `public/photos/experience-dost-team.jpg` — the team in the DOST office.

The IbajayEats entry has no photograph available, so it keeps the existing
app-mockup treatment and reads fine on its own.

### 4.8 Milestones band (new)

`components/about/Milestones.tsx`. A horizontal band of pinned polaroids
between Experience and the end of page 1 — the moment the portfolio stops being
about code and starts being about a person.

Four prints, all full-frame, all real:

| Print | File | Caption |
|---|---|---|
| TechFest stage | `public/photos/milestone-techfest.jpg` | "TechFest — on stage, headset mic and all" |
| CHED RAISE | `public/photos/milestone-ched-raise.jpg` | "CHED RAISE — raising AI education" |
| Event lanyard | `public/photos/milestone-lanyard.jpg` | "wearing the lanyard" |
| Speaking | `public/photos/editorial-mic.jpg` | "caught mid-talk" |

The four prints use different sizes and rotations so the band reads as a
scrapbook rather than a carousel: the two stage shots sit wide (16:9), the
lanyard shot is tall (3:4), the speaking shot is 3:2. Layout is a 12-column
grid with the spans `7 / 5`, `5 / 7`, `4 / 8`, `8 / 4` so the row heights
alternate and no two prints are the same width.

Each print gets a pushpin, a washi-tape corner, a handwritten caption, and a
`Reveal` on scroll. There is no hover interaction — this band is a still life.

### 4.9 The cursor toy — ink stamps (new)

`components/toy/StampCursor.tsx` + `components/toy/StampProvider.tsx` +
`components/toy/StampImpression.tsx`.

**The stamp.** A rubber-stamp graphic follows the pointer with a spring lag
(framer-motion `useSpring`, stiffness ~380, damping ~28) and lags behind real
movement, tilting up to ~10° based on pointer velocity, as if it is being
carried. The native cursor stays visible — the stamp is a companion, not a
replacement, so links and text selection never become unusable.

**Stamp zones.** Six zones are registered on page 1. A zone is any element
carrying `data-stamp` / `data-stamp-color` attributes, or a component that
calls `useStampZone({ text, color })`. Zones are scoped tightly so they never
overlap with another interaction — the ID badge's zone is its **header bar**,
because the photo frame below it owns the Batman cross-fade.

| Zone | Word | Ink |
|---|---|---|
| Hero headline | `SHIPPED` | mustard `#F5B841` |
| ID badge header bar | `APPROVED` | teal `#0E7C7B` |
| What I Do column numbers | `OPEN SOURCE` | berry `#C22460` |
| About me section header | `VERIFIED` | coral `#E4572E` |
| Skills section header | `BUILT` | sky `#4D7CFE` |
| Experience section header | `CUM LAUDE` | coral-deep `#C7431F` |

**Firing.** Dwell 220 ms inside a zone → the stamp presses (scales down, rotates
hard) and an **ink impression** is committed at the zone's centre. Clicking
inside a zone fires immediately. A faint ghost impression shows while hovering a
zone so the affordance is discoverable.

**The impression.** An SVG rectangle with a double border, the word set in the
display face, and a rough ink edge produced by an SVG `feTurbulence` +
`feDisplacementMap` filter so it looks stamped rather than printed. Each
impression gets a random tilt of ±6° and a random opacity of 0.82–0.94.

**Persistence.** Impressions stay on the page. Maximum 12; the oldest is faded
out and removed. An eraser button (bottom-left, part of the toy) clears them all.

**Sound.** A synthesized "thunk" via the Web Audio API — a 90 Hz sine thump plus
a filtered noise burst, ~130 ms. No audio asset. Because browsers block audio
until a user gesture, a small **speaker toggle** in the nav unlocks the
`AudioContext` on click; sound is off until the user opts in.

**Accessibility.**
- Under `prefers-reduced-motion`: no follower lag, no idle float, stamps fire
  on click only, sound off.
- Stamp zones are `tabIndex={0}` and fire on Enter/Space, with a visible focus
  ring.
- Impressions are `aria-hidden` — decorative only.
- The toy is mounted on page 1 only.

### 4.10 The ID badge (new)

`components/about/IdCard.tsx`. A laminated staff ID card.

- Photo: `public/profile.jpg`, cropped 3:4, rendered grayscale with a contrast
  bump, with a barcode strip beneath it.
- **Hover reveal — the Batman cross-fade.** `public/profile-masked.jpg` is the
  same base photograph with a Batman mask composited on, so the two files are
  pixel-aligned. Both are stacked in the same frame with the same crop and
  `object-position`; the masked layer sits on top at `opacity: 0` and fades to
  `opacity: 1` over 400 ms when the photo frame is hovered, fading back to `0`
  when the pointer leaves. Because the underlying pixels are identical there is
  no jump, no shimmer, and no visible crop shift — only the mask fades in.
  - On coarse pointers (touch) there is no hover, so the frame becomes
    **tap-to-toggle** instead, with an `aria-pressed` state.
  - A tiny mono caption under the frame reads `hover to unmask` on desktop and
    `tap to unmask` on touch.
  - The frame gets a 2 px coral ring and a slight lift while the mask is up,
    so the reveal reads as intentional.
  - The photo frame is explicitly **not** a stamp zone — hovering the photo
    must do the mask and nothing else.
- Fields: name, role, ID number, status, location, issue year, clearance line.
- Physical detail: a punched hole and lanyard loop at the top-left, a card
  border in kraft, a subtle gloss highlight, and a small "PHOTO ON FILE" caption.
- The badge is a stamp zone (`APPROVED`).
- Below the badge: an availability pill, quick links (LinkedIn / GitHub), and a
  copy-to-clipboard email button.

Data lives in `lib/data.ts` under `idCard`.

---

## 5. Page 2 — Work (`/work/`)

### 5.1 The scrapbook (rewritten)

`components/work/WorkScenes.tsx` → `components/work/Scrapbook.tsx` +
`components/work/Spread.tsx` + `components/work/IndexRail.tsx`.

The pinned horizontal conveyor is **removed entirely**. There is no scroll
jacking, no `sticky` stage, no `130vh × 6` scroll budget, no horizontal
translation.

**Each project is a full vertical spread.** Six `<article>` elements, each
`min-h-[92svh]`, laid out as a 12-column grid:

- copy block — 5 columns: status sticker, period, title, tagline, three bullets,
  stack tags, source / demo buttons, and the handwritten margin note,
- visual block — 7 columns: the existing `Polaroid` + `ProjectVisual` mockup
  (or `IbajayTheater` for IbajayEats), with tape, pin and doodle dressing,
- the copy and visual **alternate sides** project to project (1: left, 2: right,
  3: left, …) so the page has rhythm rather than reading as a repeated template.

Each spread is centred vertically in its own band and separated by a torn paper
edge.

**The index rail.** `components/work/IndexRail.tsx` — sticky, right edge,
desktop only (`lg+`):

- a stacked list of the six projects: number + short title, the active one in
  its accent colour,
- a `03 / 06` counter,
- **circular ↑ and ↓ arrow buttons** that scroll to the previous / next spread,
  disabled at the ends,
- clicking a rail item scrolls to that spread.

Active index is tracked with an `IntersectionObserver` over the six articles
(root margin `-45% 0px -45% 0px`).

**Mobile (`<lg`).** The rail collapses to a slim right-edge dot column with the
active dot filled in the accent colour, plus two small circular arrow buttons
pinned to the bottom-right. No names, no counter.

**Reduced motion.** Arrow jumps use `behavior: "auto"` instead of `"smooth"`.

### 5.2 Side projects (rewritten)

`components/FreedomWall.tsx` → `components/work/SideProjects.tsx` +
`components/work/ProjectCard.tsx`.

The corkboard is kept, but every card now plays a **recorded preview video**
instead of a static screenshot.

**Capture pipeline** — `scripts/capture/`:

- `scripts/capture/sites.mjs` — config: slug, URL, viewport, scroll script.
- `scripts/capture/capture.mjs` — the recorder.
  - Playwright Chromium, `recordVideo` sized `640 × 400` (so no transcoding is
    needed — the raw `.webm` is already the right size).
  - Headed mode by default (real GPU for the WebGL sites); falls back to
    headless with `--use-angle=swiftshader` if no display is available.
  - For each site: load → wait for network idle + a settle delay → run a
    scripted scroll (down in ~18 eased steps, hold, back up partially) →
    close → the `.webm` lands in `public/showcase/personal/<slug>.webm`.
  - Frame rate and duration are capped at roughly 12 s per site by trimming the
    tail of the recording.
- `scripts/capture/tape04.mjs` — the gameplay capture. TAPE 04 uses Three.js +
  `PointerLockControls`, so the script:
  - loads `https://tape04.vercel.app/`,
  - clicks the `START` button (a real trusted gesture, which is what
    `requestPointerLock` requires),
  - waits for the title screen to clear,
  - drives `W` / `A` / `S` / `D` in a loop with `page.keyboard.down/up`,
  - moves the mouse with `page.mouse.move` to turn (pointer lock reads
    `movementX/Y` from dispatched Chromium input events),
  - records ~14 s, including the title screen, which is good — it shows the
    game starting.

Output: 7 × `.webm` in `public/showcase/personal/`. Target ≤ 700 KB each
(≈ 4 MB total). The existing 1280×800 `.jpg` files are reused as the video
`poster` attribute, so **no new poster images are needed**.

**Card behaviour.**

- `<video muted loop playsinline preload="metadata" poster={existing .jpg}>`.
- Autoplays when it scrolls into view; **paused when it leaves** (Intersection
  Observer) so only one or two videos decode at a time.
- On hover the `playbackRate` nudges to `1.25` for extra life.
- Under `prefers-reduced-motion`, the video is not rendered at all — the poster
  `.jpg` is shown instead.
- The card keeps the existing browser chrome, pushpin, tilt, name, kicker,
  handwritten blurb, and tag row, and adds an `↗ open live` overlay button that
  opens the real site.

`lib/data.ts` gains a `video?: string` field on `PersonalProject`.

### 5.3 Why not iframe embeds

All seven live sites are technically frame-embeddable (no `X-Frame-Options`).
Embedding them was rejected: seven WebGL / Three.js applications loading at
once is a real performance and battery problem on mobile, and it makes the page
weight unpredictable. Recorded video is deterministic, costs nothing at runtime,
and cannot break when a Vercel deploy changes.

---

## 6. Page 3 — Contact (`/contact/`)

`components/Contact.tsx` is split into `components/contact/*`. The page is
deliberately spacious — four bands, each with room to breathe.

1. **Availability hero** — display headline ("Let's build something worth
   shipping."), an availability pill with a pulsing green dot, and a short
   paragraph about what he is looking for.
2. **Channels + form** — a 5/7 split. Left: four large channel cards (email,
   phone, LinkedIn, GitHub) each with an icon, the label, a one-line purpose
   note, and a copy-to-clipboard button. Right: the existing contact form on
   ruled paper, with the honeypot, Web3Forms delivery and the `mailto:`
   fallback preserved exactly.
3. **What I'm looking for** — three items (role type, the kind of product, the
   kind of team) with a handwritten "I answer fast" note.
4. **Location band** — Ibajay, Aklan / UTC+8, a large "say hi" CTA, and a
   cluster of link-outs (GitHub, LinkedIn, email, phone).

Data for channels and "looking for" lives in `lib/data.ts`.

---

## 7. Data model changes (`lib/data.ts`)

New / extended exports:

```ts
export const idCard = {
  holder: "Piolo V. Mangilog",
  role: "Software Engineer",
  id: "PM-2026-0417",
  status: "OPEN TO WORK",
  location: "Ibajay, Aklan, PH",
  issued: "2026",
  clearance: "Cum Laude · BS Information Technology",
};

export const capabilities = [
  {
    key: "mobile", num: "01", title: "Mobile Apps", icon: "smartphone",
    blurb: "Cross-platform apps that reach real users — built, shipped, and still running.",
    proof: ["iSkolar — DOST Region VI scholars", "IbajayEats customer + vendor apps"],
  },
  {
    key: "ml", num: "02", title: "ML & Computer Vision", icon: "scan",
    blurb: "Models that run on the device, in the field, with no connection required.",
    proof: ["BlindSpot — on-device object detection", "FRS DTR — facial attendance logging"],
  },
  {
    key: "fullstack", num: "03", title: "Full-Stack Systems", icon: "layers",
    blurb: "End to end — database, API, web client, and the deployment behind it.",
    proof: ["IbajayEats API, admin console, deploy", "Procurement system — DOST Aklan"],
  },
];

export const contactChannels = [
  { icon: "mail",     label: "piolovenusmangilog@gmail.com",
    href: "mailto:piolovenusmangilog@gmail.com",
    purpose: "Best for anything with detail. I reply within a day.",
    copyable: true },
  { icon: "phone",    label: "+63 956 638 8760",
    href: "tel:+639566388760",
    purpose: "Calls and voice notes, weekdays 9am–6pm PHT.",
    copyable: true },
  { icon: "linkedin", label: "linkedin.com/in/piolo-mangilog",
    href: "https://linkedin.com/in/piolo-mangilog",
    purpose: "Roles, referrals, and professional context.",
    copyable: false },
  { icon: "github",   label: "github.com/Piyolo",
    href: "https://github.com/Piyolo",
    purpose: "Code, commits, and the open-source side projects.",
    copyable: false },
];

export const lookingFor = [
  { title: "Full-stack or mobile roles",
    detail: "Senior-ish scope, production code, someone who ships." },
  { title: "Product that reaches actual users",
    detail: "Government, education, or local commerce — anywhere the stakes are real." },
  { title: "Small teams, real ownership",
    detail: "I like owning a slice end to end, not a slice of a slice." },
];
```

export const milestones = [
  { image: "/photos/milestone-techfest.jpg",
    caption: "TechFest — on stage, headset mic and all",
    span: "lg:col-span-7", tape: "#F5B841" },
  { image: "/photos/milestone-ched-raise.jpg",
    caption: "CHED RAISE — raising AI education",
    span: "lg:col-span-5", tape: "#0E7C7B" },
  { image: "/photos/milestone-lanyard.jpg",
    caption: "wearing the lanyard",
    span: "lg:col-span-4", tape: "#C22460" },
  { image: "/photos/editorial-mic.jpg",
    caption: "caught mid-talk",
    span: "lg:col-span-8", tape: "#4D7CFE" },
];
```

`PersonalProject` gains `video?: string`.

`lib/work.ts` gains a `shortTitle` per slug for the index rail.

---

## 8. New files

```
app/
  page.tsx                     (rewritten — About page)
  work/page.tsx                (new)
  contact/page.tsx             (new)
  layout.tsx                   (updated — grain overlay, metadata)
  globals.css                  (updated — new keyframes, stamp styles)
  not-found.tsx                (updated)
  sitemap.ts / robots.ts       (updated)
components/
  Nav.tsx                      (rewritten — route-based)
  Footer.tsx                   (updated — route-aware)
  about/AboutLayout.tsx        (new — 2-col shell)
  about/IdCard.tsx             (new)
  about/Hero.tsx               (moved + reworked)
  about/AboutMe.tsx            (moved + restyled)
  about/WhatIDo.tsx            (new)
  about/PaperPortrait.tsx      (new)
  about/Experience.tsx         (moved + restyled + photos)
  about/Milestones.tsx         (new — pinned polaroid band)
  skills/SkillsBoard.tsx       (moved + magnetic)
  work/Scrapbook.tsx           (new — replaces WorkScenes)
  work/Spread.tsx              (new)
  work/IndexRail.tsx           (new)
  work/SideProjects.tsx        (new — replaces FreedomWall)
  work/ProjectCard.tsx         (new)
  contact/ContactHero.tsx      (new)
  contact/Channels.tsx         (new)
  contact/ContactForm.tsx      (new — extracted)
  contact/LookingFor.tsx       (new)
  contact/LocationBand.tsx     (new)
  toy/StampProvider.tsx        (new)
  toy/StampCursor.tsx          (new)
  toy/StampImpression.tsx      (new)
  toy/useStampZone.ts          (new)
scripts/
  capture/
    capture.mjs                  (new)
    sites.mjs                    (new)
    tape04.mjs                   (new)
    README.md                    (new)
  prepare-photos.ps1             (new — EXIF-normalise, downscale, re-encode
                                   the user's source photos into public/photos)
public/
  photos/
    portrait-cut.jpg             (NEW — palm-tree selfie; the paper-cut portrait)
    milestone-techfest.jpg       (NEW)
    milestone-ched-raise.jpg     (NEW)
    milestone-lanyard.jpg        (NEW)
    editorial-mic.jpg            (NEW)
    experience-dost-office.jpg   (NEW)
    experience-dost-team.jpg     (NEW)
  showcase/personal/*.webm     (7 new, generated by the capture pipeline)
docs/superpowers/specs/
  2026-10-22-three-page-portfolio-rebuild-design.md   (this file)
```

Deleted: `components/three/FixedScene.tsx`, `components/work/WorkScenes.tsx`,
`components/FreedomWall.tsx`, `components/Hero.tsx`, `components/About.tsx`,
`components/Skills.tsx`, `components/Experience.tsx`, `components/Contact.tsx`.

---

## 9. Testing & verification

1. `npm run build` completes with `output: "export"` and emits
   `out/index.html`, `out/work/index.html`, `out/contact/index.html`.
2. `npm run lint` and `tsc --noEmit` pass clean.
3. Manual pass in a browser at 375 px, 768 px, 1280 px and 1920 px:
   - the badge is visible and pinned for the whole of page 1 on desktop,
   - no horizontal scrollbar appears on any page at any width,
   - the scrapbook advances downward only; the rail counter and arrows track,
   - each side-project card plays a video, pauses when scrolled away, and the
     TAPE 04 card shows real gameplay,
   - stamps fire on the six zones and persist,
   - the Milestones band renders four polaroids at the intended spans, and the
     Experience entry shows both DOST photographs,
   - hovering the ID photo cross-fades to the Batman mask and back with no
     visible crop shift; tapping toggles it on touch,
   - stickers drag *and* magnetise,
   - the contact form still validates, hits the honeypot, and falls back to
     `mailto:` with no Web3Forms key set.
4. A Playwright screenshot sweep of all three pages at desktop and mobile
   widths, compared against the existing design language.

---

## 10. Risks

| Risk | Mitigation |
|---|---|
| Side-project URLs change or break | Capture is a separate, re-runnable script; the poster `.jpg` fallback still renders |
| TAPE 04 pointer lock does not engage in headless capture | Script runs headed by default; the title-screen frame alone is an acceptable fallback |
| 7 videos inflate the page | Intersection-observer pause, 640×400 VP8, ~700 KB each |
| Magnetic stickers fight the drag transform | Magnet disabled while dragging; separate motion values |
| `trailingSlash` breaks the existing GitHub Pages workflow | Workflow updated in the same change; `NEXT_BASE_PATH` still respected |
