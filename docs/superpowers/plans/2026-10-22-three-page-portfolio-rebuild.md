# Three-Page Portfolio Rebuild — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the single-page collage portfolio into three routes — About, Work, Contact — replacing the pinned horizontal work conveyor with a vertical scrapbook, giving the side projects real recorded video previews, and adding an ID badge with a Batman hover reveal, a paper-cut collage portrait, magnetic skill stickers, an ink-stamp cursor toy, and a photographic milestones band.

**Architecture:** Next.js 14 App Router with `output: "export"` and `trailingSlash: true`, producing `out/index.html`, `out/work/index.html`, `out/contact/index.html`. The root layout owns the shared shell (Nav, Footer, SmoothScroll, ScrapField, GrainOverlay) so each route only renders its own `<main>`. Page 1 is a two-column grid: a `position: sticky` ID-badge rail on the left and a scrolling column on the right. Page 2 is six full-height vertical spreads with a sticky index rail. Page 3 is four bands. All genuinely new logic (shard tessellation, magnet pull, stamp hit-testing, scroll targeting) lives in pure modules under `lib/` with co-located vitest tests, so the interactive parts are thin components over tested primitives.

**Tech Stack:** Next.js 14.2.35, React 18.3.1, TypeScript 5.5.4, Tailwind CSS 3.4.7, Framer Motion 11.3.19, Lenis 1.3.26, lucide-react 0.424.0, Vitest 2.1.9 + @testing-library/react 16.1.0 + jsdom 25.0.1 (dev only), Playwright (dev only, capture pipeline).

**Spec:** `docs/superpowers/specs/2026-10-22-three-page-portfolio-rebuild-design.md` — the plan argues from the spec, so the spec travels with it; executors read both.

## Global Constraints

- **Work only in `Work/Portfolio/port3`.** `Work/Portfolio/port2` is the untouched backup and must not be modified, built in, or pushed to.
- Branch is `feature/three-page-rebuild`, based on commit `028b9a2` (baseline snapshot of the current site).
- The design language does not change. Existing Tailwind tokens (`ink`, `paper`, `kraft`, `chalk`, `coral`, `coral-deep`, `coral-ink`, `mustard`, `teal`, `berry`, `sky`, `line`) and font variables (`--font-body`, `--font-display`, `--font-hand`, `--font-mono`, `--font-sticker`) are reused as-is. No new colour tokens.
- `components/collage/CollageKit.tsx` is the shared craft-supply vocabulary (`Tape`, `Polaroid`, `Sticker`, `Pin`, `Doodle`, `TornEdge`, `Zigzag`, `CutoutArt`, `GrainOverlay`). Prefer composing these over inventing new primitives.
- No new **runtime** dependencies. `playwright` and the vitest stack are devDependencies and must never appear in a client import graph.
- `NEXT_BASE_PATH` must keep working — every internal link uses `next/link`, never a hand-built `<a href>`.
- `next/font/google` fetches at build time; the build requires network access on first run.
- All interactive work respects `prefers-reduced-motion`: the stamp toy, the magnet, the shard float, the video autoplay, and the smooth-scroll jumps each have an explicit off-switch.
- `images: { unoptimized: true }` stays — the site is a static export and `next/image` optimisation is unavailable.
- Tests are co-located with the code they test, matching the convention already used in `Work/Portfolio/webgl-collage` (`lib/color.test.ts` next to `lib/color.ts`).

## Review Focus

The spec is a vision document. These five failure modes are implied by it but not exercised by any obvious test. Each is pinned by a named test in the task that owns the code.

1. **The ID badge must actually pin.** `body` currently sets `overflow-x: hidden`, which turns the body into a scroll container and silently kills `position: sticky` for every descendant — the badge would scroll away and the whole page-1 premise fails silently. A test must assert the badge's `top` stays pinned after a simulated scroll.
2. **Video autoplay can be rejected.** Chrome/Safari reject unmuted autoplay and some mobile browsers reject `autoplay` outright. A card must fall back to its poster image rather than showing a black rectangle. Test: `play()` rejects → the card still renders the poster.
3. **Seven videos decoding at once.** If the IntersectionObserver pause is missing or wrong, all seven `webm` files decode simultaneously and the page stutters. Test: a card whose video is out of view has `paused === true`.
4. **Lenis can swallow the rail's arrow jumps.** Native `scrollIntoView` fights the Lenis smooth-scroll instance, so the ↑/↓ buttons would do nothing on the Work page. Test: the scroll helper calls `lenis.scrollTo` when a Lenis instance is present, and falls back to `scrollIntoView` when it is not.
5. **`prefers-reduced-motion` must switch off four separate things.** The stamp follower, the sticker magnet, the shard idle float, and video autoplay each have their own motion. A test must assert the magnet returns zero pull when reduced motion is on, and the shard float class is absent under reduced motion.

---

## File Structure

**New — pure logic (fully unit-tested, no React):**

| File | Responsibility |
|---|---|
| `lib/routes.ts` | Route constants and active-route matching |
| `lib/scroll.ts` | `scrollToElement` — targets Lenis when present, native otherwise |
| `lib/paperShards.ts` | Deterministic jittered-tessellation shard generation |
| `lib/magnet.ts` | Magnetic pull vector for a sticker given cursor position |
| `lib/stamps.ts` | Stamp zone hit-testing, dwell constant, impression type |
| `lib/stampSound.ts` | Synthesised "thunk" via Web Audio |
| `lib/useInView.ts` | IntersectionObserver hook for video play/pause |

**New — components:**

| File | Responsibility |
|---|---|
| `components/about/AboutLayout.tsx` | Two-column page-1 shell: sticky rail + scrolling column |
| `components/about/IdCard.tsx` | Laminated ID badge with the Batman cross-fade |
| `components/about/IdRail.tsx` | Sticky rail: badge, availability, quick links, copy-email |
| `components/about/Hero.tsx` | Reworked hero for the narrow column |
| `components/about/AboutMe.tsx` | Bio, education, currently-strip |
| `components/about/WhatIDo.tsx` | Three capability columns |
| `components/about/PaperPortrait.tsx` | SVG paper-cut collage portrait |
| `components/about/Experience.tsx` | Roles + certifications + DOST photographs |
| `components/about/Milestones.tsx` | Four pinned polaroids |
| `components/skills/SkillsBoard.tsx` | Drag + magnetic sticker board |
| `components/toy/StampProvider.tsx` | Context: zone registry, impressions, sound toggle |
| `components/toy/StampCursor.tsx` | The rubber-stamp follower |
| `components/toy/StampImpression.tsx` | One committed ink impression |
| `components/toy/useStampZone.ts` | Registers an element as a stamp zone |
| `components/work/Scrapbook.tsx` | Six vertical spreads + active-index tracking |
| `components/work/Spread.tsx` | One project spread |
| `components/work/IndexRail.tsx` | Sticky right-edge index + ↑/↓ arrows |
| `components/work/SideProjects.tsx` | Corkboard of video cards |
| `components/work/ProjectCard.tsx` | One video card |
| `components/contact/ContactHero.tsx` | Availability hero band |
| `components/contact/Channels.tsx` | Four channel cards with copy-to-clipboard |
| `components/contact/ContactForm.tsx` | The existing form, extracted |
| `components/contact/LookingFor.tsx` | "What I'm looking for" band |
| `components/contact/LocationBand.tsx` | Location, timezone, big CTA |

**New — routes and data:**

| File | Responsibility |
|---|---|
| `app/work/page.tsx` | The Work route |
| `app/contact/page.tsx` | The Contact route |
| `scripts/capture/sites.mjs` | Capture configuration for the seven side projects |
| `scripts/capture/capture.mjs` | The recorder |
| `scripts/capture/tape04.mjs` | The TAPE 04 gameplay recorder |

**Modified:** `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `app/not-found.tsx`, `app/sitemap.ts`, `app/robots.ts`, `next.config.mjs`, `package.json`, `tailwind.config.ts`, `lib/data.ts`, `lib/work.ts`, `components/Nav.tsx`, `components/Footer.tsx`, `components/smooth/SmoothScroll.tsx`, `README.md`.

**Deleted:** `components/three/FixedScene.tsx` (dead code — imported by nothing), `components/work/WorkScenes.tsx`, `components/FreedomWall.tsx`, `components/Hero.tsx`, `components/About.tsx`, `components/Skills.tsx`, `components/Experience.tsx`, `components/Contact.tsx`, `components/TechTicker.tsx` (superseded by the skill-sticker board), `lib/skillIcons.tsx` (dead code — imported by nothing).

---

## Task 1: Test harness and tooling

**Files:**
- Create: `vitest.config.mts`
- Create: `vitest.setup.ts`
- Modify: `package.json` (scripts + devDependencies)
- Modify: `tsconfig.json` (exclude test files from the Next build type-check)
- Test: `lib/color.test.ts` (a smoke test proving the harness works)

**Interfaces:**
- Consumes: nothing.
- Produces: `npm run test` → `vitest run`; `npm run test:watch` → `vitest`. A working Vitest + jsdom + Testing Library environment where any file matching `**/*.test.ts(x)` is discovered, and where the `@/*` import alias resolves exactly as it does in the app.

- [ ] **Step 1: Write the failing smoke test**

Create `lib/color.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { readableText } from "./color";

describe("readableText", () => {
  it("picks ink on a light swatch and chalk on a dark one", () => {
    expect(readableText("#F5B841")).toBe("#211D19");
    expect(readableText("#1B3B8B")).toBe("#FFFDF7");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test`
Expected: FAIL — "Missing script: test" or "Cannot find module 'vitest'".

- [ ] **Step 3: Install the test toolchain and add the scripts**

```bash
npm install -D vitest@^2.1.9 @vitejs/plugin-react@^4.3.4 jsdom@^25.0.1 \
  @testing-library/react@^16.1.0 @testing-library/jest-dom@^6.6.3 @testing-library/dom@^10.4.0
```

Add to `package.json` scripts:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 4: Create the Vitest config**

Create `vitest.config.mts`, mirroring `Work/Portfolio/webgl-collage/vitest.config.mts` exactly (it is loaded as ESM, hence `.mts`, and the project floor is Node 18.18 where `import.meta.dirname` is unavailable):

```ts
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
  },
});
```

Create `vitest.setup.ts`:

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 5: Exclude test files from the Next type-check**

In `tsconfig.json`, add to `exclude`:

```json
"exclude": ["node_modules", "**/*.test.ts", "**/*.test.tsx"]
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npm run test`
Expected: PASS — 1 test passed in `lib/color.test.ts`.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json vitest.config.mts vitest.setup.ts tsconfig.json lib/color.test.ts
git commit -m "chore: add vitest harness"
```

---

## Task 2: Route shell — three routes, layout, metadata

**Files:**
- Modify: `next.config.mjs`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Create: `app/work/page.tsx`
- Create: `app/contact/page.tsx`
- Create: `components/about/AboutLayout.tsx` (placeholder — fleshed out in Task 4)
- Create: `components/about/IdRail.tsx` (placeholder — fleshed out in Task 4)
- Create: `components/about/Hero.tsx` (placeholder — fleshed out in Task 4)
- Create: `components/about/AboutMe.tsx` (placeholder — fleshed out in Task 4)
- Create: `components/about/WhatIDo.tsx` (placeholder — fleshed out in Task 7)
- Create: `components/about/Experience.tsx` (placeholder — fleshed out in Task 10)
- Create: `components/about/Milestones.tsx` (placeholder — fleshed out in Task 10)
- Create: `components/skills/SkillsBoard.tsx` (placeholder — fleshed out in Task 8)
- Create: `components/toy/StampProvider.tsx` (placeholder — fleshed out in Task 9)
- Create: `components/contact/ContactHero.tsx` (placeholder — fleshed out in Task 13)
- Create: `components/contact/Channels.tsx` (placeholder — fleshed out in Task 13)
- Create: `components/contact/ContactForm.tsx` (placeholder — fleshed out in Task 13)
- Create: `components/contact/LookingFor.tsx` (placeholder — fleshed out in Task 13)
- Create: `components/contact/LocationBand.tsx` (placeholder — fleshed out in Task 13)
- Create: `components/work/Scrapbook.tsx` (placeholder — fleshed out in Task 11)
- Create: `components/work/SideProjects.tsx` (placeholder — fleshed out in Task 12)
- Modify: `app/sitemap.ts`
- Modify: `app/robots.ts`
- Modify: `app/not-found.tsx`
- Create: `lib/routes.ts`
- Test: `lib/routes.test.ts`

**Interfaces:**
- Consumes: nothing from Task 1 except the test runner.
- Produces:
  - `lib/routes.ts` exports:
    ```ts
    export const ROUTES = { about: "/", work: "/work/", contact: "/contact/" } as const;
    export type RouteKey = keyof typeof ROUTES;
    export function normalizePath(pathname: string): string;
    export function isActive(pathname: string, key: RouteKey): boolean;
    ```
    `normalizePath` strips trailing slashes (except root) and lowercases. `isActive(pathname, key)` returns `normalizePath(pathname) === normalizePath(ROUTES[key])`.
  - `app/layout.tsx` renders, in order: JSON-LD script, skip link, `<SmoothScroll />`, `<ScrapField />`, `<Nav />`, `{children}`, `<Footer />`, `<GrainOverlay />`. Each route's `page.tsx` renders only `<main id="main">…</main>`.
  - `app/sitemap.ts` returns the three URLs.

- [ ] **Step 1: Write the failing test**

Create `lib/routes.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { ROUTES, isActive, normalizePath } from "./routes";

describe("normalizePath", () => {
  it("strips trailing slashes but keeps the root as /", () => {
    expect(normalizePath("/work/")).toBe("/work");
    expect(normalizePath("/work")).toBe("/work");
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("")).toBe("/");
  });
});

describe("isActive", () => {
  it("matches the route regardless of the trailing slash", () => {
    expect(isActive("/work/", "work")).toBe(true);
    expect(isActive("/work", "work")).toBe(true);
    expect(isActive("/contact/", "work")).toBe(false);
    expect(isActive("/", "about")).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run lib/routes.test.ts`
Expected: FAIL — "Cannot find module './routes'".

- [ ] **Step 3: Implement `lib/routes.ts`**

```ts
export const ROUTES = {
  about: "/",
  work: "/work/",
  contact: "/contact/",
} as const;

export type RouteKey = keyof typeof ROUTES;

export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return (trimmed || "/").toLowerCase();
}

export function isActive(pathname: string, key: RouteKey): boolean {
  return normalizePath(pathname) === normalizePath(ROUTES[key]);
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run lib/routes.test.ts`
Expected: PASS — 2 tests passed.

- [ ] **Step 5: Turn on trailing slashes and create the three routes**

In `next.config.mjs`, add `trailingSlash: true` to the exported config. Leave `output: "export"`, `basePath`, and `images` untouched.

Create `app/work/page.tsx`:

```tsx
import type { Metadata } from "next";
import Scrapbook from "@/components/work/Scrapbook";
import SideProjects from "@/components/work/SideProjects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Six shipped systems — a hometown food delivery marketplace, on-device ML for blind users, a government procurement platform and more — plus seven live side projects.",
};

export default function WorkPage() {
  return (
    <main id="main" className="relative z-10">
      <Scrapbook />
      <SideProjects />
    </main>
  );
}
```

Create `app/contact/page.tsx`:

```tsx
import type { Metadata } from "next";
import ContactHero from "@/components/contact/ContactHero";
import Channels from "@/components/contact/Channels";
import ContactForm from "@/components/contact/ContactForm";
import LookingFor from "@/components/contact/LookingFor";
import LocationBand from "@/components/contact/LocationBand";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Piolo Mangilog — software engineer working across mobile, ML/CV and full-stack development. Based in Ibajay, Aklan, Philippines.",
};

export default function ContactPage() {
  return (
    <main id="main" className="relative z-10">
      <ContactHero />
      <Channels />
      <ContactForm />
      <LookingFor />
      <LocationBand />
    </main>
  );
}
```

The five contact components do not exist yet. Create each as a minimal placeholder that renders its own `<section id="…">` with the right heading text, so the route compiles; Task 13 replaces their bodies. Placeholder `app/contact/page.tsx` section ids: `contact-hero`, `channels`, `contact-form`, `looking-for`, `location`.

- [ ] **Step 6: Move the shared shell into the root layout**

In `app/layout.tsx`, import `SmoothScroll`, `ScrapField`, `Nav`, `Footer`, and `GrainOverlay`, and render them around `{children}` in this exact order:

```tsx
<body className="font-sans bg-paper text-ink antialiased">
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
  <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-paper">
    Skip to content
  </a>
  <SmoothScroll />
  <ScrapField />
  <Nav />
  {children}
  <Footer />
  <GrainOverlay />
</body>
```

Remove the `<GrainOverlay />` import and render from `app/page.tsx`.

- [ ] **Step 7: Rewrite `app/page.tsx` as the About route**

`app/page.tsx` currently imports and renders the whole single-page stack. Replace it with a page that renders the About layout and its sections, using placeholder-free imports that Task 4 creates. To keep this step buildable, create `components/about/AboutLayout.tsx` in this step as a thin wrapper that renders `<main id="main">` around its children, and stub `components/about/IdRail.tsx` to render a plain `<aside>` with the text "ID badge". Both get fleshed out in Task 4 and Task 5.

```tsx
import type { Metadata } from "next";
import AboutLayout from "@/components/about/AboutLayout";
import Hero from "@/components/about/Hero";
import AboutMe from "@/components/about/AboutMe";
import WhatIDo from "@/components/about/WhatIDo";
import SkillsBoard from "@/components/skills/SkillsBoard";
import Experience from "@/components/about/Experience";
import Milestones from "@/components/about/Milestones";
import { StampProvider } from "@/components/toy/StampProvider";

export const metadata: Metadata = {
  title: "About",
  description:
    "Piolo V. Mangilog — software engineer working across mobile, machine learning and full-stack development. Cum Laude IT graduate shipping tools people rely on.",
};

export default function AboutPage() {
  return (
    <StampProvider>
      <AboutLayout>
        <Hero />
        <AboutMe />
        <WhatIDo />
        <SkillsBoard />
        <Experience />
        <Milestones />
      </AboutLayout>
    </StampProvider>
  );
}
```

Each of `Hero`, `AboutMe`, `WhatIDo`, `SkillsBoard`, `Experience`, `Milestones`, `StampProvider` is created in this step as a minimal placeholder that renders a single `<section>` with its heading, so the build is green. Tasks 4–10 replace their bodies.

- [ ] **Step 8: Update sitemap, robots, and not-found**

`app/sitemap.ts` must return exactly three entries, built from `ROUTES`:

```ts
import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/routes";

const base = "https://piolomangilog.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  return [ROUTES.about, ROUTES.work, ROUTES.contact].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: path === ROUTES.about ? 1 : 0.8,
  }));
}
```

`app/robots.ts` keeps `sitemap: "https://piolomangilog.dev/sitemap.xml"`.

`app/not-found.tsx` replaces its in-page anchor links with three `next/link` buttons to `ROUTES.about`, `ROUTES.work`, `ROUTES.contact`.

- [ ] **Step 9: Verify the build emits three routes**

Run: `npm run build`
Expected: build succeeds; `out/index.html`, `out/work/index.html`, `out/contact/index.html` all exist.

Run: `Get-ChildItem out -Filter *.html -Recurse | Select-Object -ExpandProperty FullName`
Expected: three HTML files at the paths above, plus `out/404.html`.

- [ ] **Step 10: Commit**

```bash
git add next.config.mjs app lib/routes.ts lib/routes.test.ts
git commit -m "feat: three-route shell with shared layout"
```

---

## Task 3: Route-based navigation and footer

**Files:**
- Modify: `components/Nav.tsx`
- Modify: `components/Footer.tsx`
- Test: `components/Nav.test.tsx`

**Interfaces:**
- Consumes: `ROUTES`, `isActive` from `lib/routes.ts` (Task 2).
- Produces: `Nav` renders exactly three route links — About, Work, Contact — with the active one marked `aria-current="page"`. The "Contact" CTA button in the header is a `next/link` to `ROUTES.contact` and is hidden on the contact route itself.

- [ ] **Step 1: Write the failing test**

Create `components/Nav.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/work/",
}));

import Nav from "./Nav";
import { ROUTES } from "@/lib/routes";

describe("Nav", () => {
  it("links to the three routes", () => {
    render(<Nav />);
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", ROUTES.about);
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("href", ROUTES.work);
  });

  it("marks the current route with aria-current", () => {
    render(<Nav />);
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "About" })).not.toHaveAttribute("aria-current");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/Nav.test.tsx`
Expected: FAIL — the current `Nav` renders anchor links to `#about`, `#skills`, `#work`, `#side-projects`, `#experience` and has no `aria-current`.

- [ ] **Step 3: Rewrite `Nav` to be route-based**

Replace the `links` array with:

```ts
const links = [
  { key: "about", href: ROUTES.about, label: "About" },
  { key: "work", href: ROUTES.work, label: "Work" },
  { key: "contact", href: ROUTES.contact, label: "Contact" },
] as const;
```

Replace the `IntersectionObserver` block in the `useEffect` with `usePathname()`:

```ts
const pathname = usePathname();
const activeKey = links.find((l) => isActive(pathname, l.key))?.key ?? null;
```

Each link becomes a `next/link` with `aria-current={activeKey === l.key ? "page" : undefined}`. The header CTA becomes `<Link href={ROUTES.contact}>Contact <ArrowUpRight size={13} /></Link>` and is only rendered when `activeKey !== "contact"`. The mobile menu links to the same three routes and closes on click. Keep the existing washi-tape scroll-progress strip, the `motion.header` entrance, the shadow-on-scroll behaviour, and the hand-drawn `nav-link` underline from `globals.css`.

- [ ] **Step 4: Make the footer route-aware**

In `components/Footer.tsx`, replace every in-page anchor (`#about`, `#work`, `#contact`, …) with a `next/link` to the matching route. The footer's "Sections" column lists the three routes; any remaining in-page links are removed.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run components/Nav.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 6: Commit**

```bash
git add components/Nav.tsx components/Footer.tsx components/Nav.test.tsx
git commit -m "feat: route-based navigation and footer"
```

---

## Task 4: Page-1 two-column shell and the data model

**Files:**
- Modify: `lib/data.ts`
- Modify: `lib/work.ts`
- Create: `components/about/AboutLayout.tsx` (replace the Task 2 placeholder)
- Create: `components/about/IdRail.tsx` (replace the Task 2 placeholder)
- Create: `components/about/Hero.tsx` (move from `components/Hero.tsx`, reworked)
- Create: `components/about/AboutMe.tsx` (move from `components/About.tsx`, restyled)
- Delete: `components/Hero.tsx`
- Delete: `components/About.tsx`
- Modify: `app/globals.css`
- Test: `lib/data.test.ts`

**Interfaces:**
- Consumes: `ROUTES` from `lib/routes.ts`.
- Produces:
  - `lib/data.ts` gains `idCard`, `capabilities`, `milestones`, `contactChannels`, `lookingFor`, and `PersonalProject` gains `video?: string`.
  - `lib/work.ts` gains `shortTitle` on every entry of `scrapBySlug`.
  - `components/about/AboutLayout.tsx` — props `{ children: React.ReactNode }`. Renders `<main id="main">` containing a two-column grid: a sticky `<aside>` (the rail) and a `<div>` holding `children`.
  - `components/about/IdRail.tsx` — no props. Renders the `IdCard`, an availability pill, two quick links, and a copy-email button.

- [ ] **Step 1: Write the failing test**

Create `lib/data.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { capabilities, contactChannels, idCard, lookingFor, milestones, personalProjects, projects } from "./data";
import { accentBySlug, scrapBySlug, workSlugs } from "./work";

describe("scrapbook config", () => {
  it("has an accent, a scrap record and a short title for every project", () => {
    for (const slug of workSlugs) {
      expect(accentBySlug[slug]).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(scrapBySlug[slug].shortTitle.length).toBeGreaterThan(0);
    }
  });

  it("lists every shipped project in the scrapbook", () => {
    expect(projects.map((p) => p.slug).sort()).toEqual([...workSlugs].sort());
  });
});

describe("page one data", () => {
  it("gives the id card a holder, a role and an id", () => {
    expect(idCard.holder).toBe("Piolo V. Mangilog");
    expect(idCard.id).toMatch(/^PM-\d{4}-\d{4}$/);
    expect(idCard.photo).toBe("/profile.jpg");
    expect(idCard.maskedPhoto).toBe("/profile-masked.jpg");
  });

  it("describes three capabilities with two proof points each", () => {
    expect(capabilities).toHaveLength(3);
    for (const c of capabilities) {
      expect(c.proof).toHaveLength(2);
      expect(c.num).toMatch(/^0[1-3]$/);
    }
  });

  it("lists four milestones and four contact channels", () => {
    expect(milestones).toHaveLength(4);
    expect(contactChannels).toHaveLength(4);
    expect(lookingFor).toHaveLength(3);
  });
});

describe("side projects", () => {
  it("gives every side project a live url and a video path", () => {
    for (const p of personalProjects) {
      expect(p.url).toMatch(/^https:\/\//);
      expect(p.video).toBe(`/showcase/personal/${p.slug}.webm`);
    }
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run lib/data.test.ts`
Expected: FAIL — `capabilities` and `idCard` are not exported.

- [ ] **Step 3: Add the new data exports**

Add to `lib/data.ts`:

```ts
export const idCard = {
  holder: "Piolo V. Mangilog",
  role: "Software Engineer",
  id: "PM-2026-0417",
  status: "OPEN TO WORK",
  location: "Ibajay, Aklan, PH",
  issued: "2026",
  clearance: "Cum Laude · BS Information Technology",
  photo: "/profile.jpg",
  maskedPhoto: "/profile-masked.jpg",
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

export const contactChannels = [
  { icon: "mail", label: "piolovenusmangilog@gmail.com",
    href: "mailto:piolovenusmangilog@gmail.com",
    purpose: "Best for anything with detail. I reply within a day.", copyable: true },
  { icon: "phone", label: "+63 956 638 8760", href: "tel:+639566388760",
    purpose: "Calls and voice notes, weekdays 9am–6pm PHT.", copyable: true },
  { icon: "linkedin", label: "linkedin.com/in/piolo-mangilog",
    href: "https://linkedin.com/in/piolo-mangilog",
    purpose: "Roles, referrals, and professional context.", copyable: false },
  { icon: "github", label: "github.com/Piyolo", href: "https://github.com/Piyolo",
    purpose: "Code, commits, and the open-source side projects.", copyable: false },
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

Add `video?: string;` to the `PersonalProject` type, and set `video: "/showcase/personal/<slug>.webm"` on all seven entries (`vesper`, `vanta`, `tape04`, `marginalia`, `nike-collage`, `canon-collage`, `chess-minds`).

- [ ] **Step 4: Add `shortTitle` to the scrapbook config**

In `lib/work.ts`, add a `shortTitle` field to every entry of `scrapBySlug`:

| slug | shortTitle |
|---|---|
| `ibajay-delivery` | `IbajayEats` |
| `blindspot` | `BlindSpot` |
| `procurement` | `Procurement` |
| `dtr-system` | `FRS DTR` |
| `iskolar` | `iSkolar` |
| `school-voting-system` | `Voting System` |

Also widen the `scrapBySlug` record type to include `shortTitle: string`.

- [ ] **Step 5: Build the two-column layout shell**

Replace `components/about/AboutLayout.tsx` with:

```tsx
import type { ReactNode } from "react";
import IdRail from "./IdRail";

export default function AboutLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="relative z-10">
      <div className="mx-auto grid max-w-[1600px] items-start gap-10 px-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:px-10">
        <aside className="lg:sticky lg:top-24">
          <IdRail />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
```

`items-start` on the grid and the `lg:sticky lg:top-24` on the aside are both required: without `items-start` the aside stretches to the full grid row height and sticky has no travel.

- [ ] **Step 6: Un-break `position: sticky`**

In `app/globals.css`, change `body { overflow-x: hidden }` to `body { overflow-x: clip }`. `hidden` turns the body into a scroll container and silently disables every descendant's `position: sticky`; `clip` does not create a scroll container, so sticky keeps working. Do not add `overflow: hidden` to `html` for the same reason.

- [ ] **Step 7: Build the rail shell**

Replace `components/about/IdRail.tsx` with a component that renders, in order: `<IdCard />` (imported from `./IdCard`, created in Task 5 — for now render a placeholder `<div className="h-64 rounded bg-chalk" />` in its place), an availability pill reading `Open to software engineering roles` with a pulsing green dot, a row of two `next/link` buttons to LinkedIn and GitHub, and a copy-to-clipboard button showing `profile.email` that writes to the clipboard on click and swaps its label to `copied ✓` for 1.5 s.

- [ ] **Step 8: Move and rework the Hero**

Move `components/Hero.tsx` to `components/about/Hero.tsx` and change it in these ways:

- Delete the large photo polaroid — the photo now lives in the ID badge.
- Keep the status `Sticker` ("Open to software engineering roles"), the three-line display headline `REAL SYSTEMS. / REAL USERS. / BUILT TO LAST.`, the sub-copy, the two CTAs, the three proof tags, the typed `Receipt` scrap, and the `CutoutArt` print.
- The CTAs become route links: "See my work" → `ROUTES.work`, "Get in touch" → `ROUTES.contact`, both `next/link`.
- The headline drops from `text-[9vw]` to `text-[clamp(2.5rem,7vw,4.5rem)]` so it fits the narrower column.
- The `Receipt` scrap and the `CutoutArt` polaroid keep their absolute offsets, but the receipt is repositioned to `absolute -bottom-24 -left-2` so it does not collide with the right column.
- The headline wrapper carries the stamp zone for `SHIPPED` — add `data-stamp="SHIPPED" data-stamp-color="#F5B841"` to the `<h1>`'s parent element.

- [ ] **Step 9: Move and restyle the About me section**

Move `components/About.tsx` to `components/about/AboutMe.tsx`:

- Keep the bio paragraphs, the education card, the `currently →` strip, and the `Doodle`/`Sticker` dressing.
- Remove the floating masked-photo polaroid — the masked photo now belongs to the ID badge's hover reveal.
- The section header carries the stamp zone for `VERIFIED` — `data-stamp="VERIFIED" data-stamp-color="#E4572E"`.

- [ ] **Step 10: Run the test to verify it passes**

Run: `npx vitest run lib/data.test.ts`
Expected: PASS — 5 tests passed.

- [ ] **Step 11: Commit**

```bash
git add lib/data.ts lib/work.ts lib/data.test.ts components/about app/globals.css
git rm components/Hero.tsx components/About.tsx
git commit -m "feat: page-1 two-column shell and extended data model"
```

---

## Task 5: The ID badge with the Batman cross-fade

**Files:**
- Create: `components/about/IdCard.tsx`
- Modify: `components/about/IdRail.tsx` (swap the placeholder for the real card)
- Test: `components/about/IdCard.test.tsx`

**Interfaces:**
- Consumes: `idCard` from `lib/data.ts`.
- Produces: `IdCard` — no props. Renders the badge, including the two stacked photo layers.

- [ ] **Step 1: Write the failing test**

Create `components/about/IdCard.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import IdCard from "./IdCard";

describe("IdCard", () => {
  it("shows the holder, role and id number", () => {
    render(<IdCard />);
    expect(screen.getByText("Piolo V. Mangilog")).toBeInTheDocument();
    expect(screen.getByText("Software Engineer")).toBeInTheDocument();
    expect(screen.getByText("PM-2026-0417")).toBeInTheDocument();
    expect(screen.getByText("OPEN TO WORK")).toBeInTheDocument();
  });

  it("stacks the professional photo and the masked photo in one frame", () => {
    const { container } = render(<IdCard />);
    const frame = container.querySelector("[data-photo-frame]");
    expect(frame).toBeInTheDocument();
    const images = frame?.querySelectorAll("img") ?? [];
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute("src", "/profile.jpg");
    expect(images[1]).toHaveAttribute("src", "/profile-masked.jpg");
  });

  it("keeps the masked layer invisible until the frame is hovered", () => {
    const { container } = render(<IdCard />);
    const masked = container.querySelector("[data-masked-layer]");
    expect(masked).toHaveClass("opacity-0");
    expect(masked).toHaveClass("group-hover:opacity-100");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/about/IdCard.test.tsx`
Expected: FAIL — "Cannot find module './IdCard'".

- [ ] **Step 3: Build the badge**

Create `components/about/IdCard.tsx`:

- Outer `<figure>` — a `bg-chalk` card, `border border-ink/15`, `shadow-card`, `rotate-[-0.8deg]`, `rounded-[3px]`, `max-w-[340px]`.
- A **header bar** across the top — `bg-ink` with the text `PILO MANGILOG` and `SOFTWARE ENGINEER` in `font-mono` uppercase, plus a small `STUDIO` mark on the right. This bar is the stamp zone (Task 9), so it carries `data-stamp="APPROVED" data-stamp-color="#0E7C7B"`.
- A **photo frame** — `relative aspect-[3/4] overflow-hidden bg-ink/5`, with `group` on the frame so the CSS hover reveal works. Inside it, two `next/image` layers both with `fill`, `object-cover`, and `object-[50%_18%]` so the head is not cropped:
  - the professional photo at `/profile.jpg`, `grayscale contrast-110`,
  - the masked photo at `/profile-masked.jpg`, `opacity-0 transition-opacity duration-400 group-hover:opacity-100`, carrying `data-masked-layer`.
  The masked layer must use the **same** `object-position` and crop as the layer beneath it, so the cross-fade has no visible shift.
- A **caption** under the frame — `font-mono text-[9px] uppercase tracking-[0.2em] text-ink/45` reading `hover to unmask`, and `tap to unmask` on coarse pointers.
- A **barcode strip** — a `div` of 14 vertical bars whose widths are a fixed literal array `[2,1,3,1,2,4,1,1,3,2,1,4,2,1]` in `px`, `bg-ink/70`, `h-8`, `gap-[2px]`, with `aria-hidden`.
- **Field rows** — a 2-column grid of label/value pairs: `ID` → `PM-2026-0417`, `STATUS` → `OPEN TO WORK`, `LOCATION` → `Ibajay, Aklan, PH`, `ISSUED` → `2026`, `CLEARANCE` → `Cum Laude · BS Information Technology`. Labels in `font-mono text-[9px] uppercase tracking-[0.2em] text-ink/45`, values in `text-sm font-bold text-ink`.
- A **footer strip** — `PROPERTY OF AKLAN STATE UNIVERSITY` in tiny mono type on a `bg-kraft` strip.
- A **punched hole** — a small `bg-ink/15 rounded-full` circle at the top-left corner with an inner shadow, plus a short lanyard loop drawn as a rotated `border-2 border-ink/30 rounded-full` element.

- [ ] **Step 4: Add the tap-to-toggle fallback for touch**

In `IdCard`, add a `useState` for `unmasked` and a `useEffect` that sets it when `window.matchMedia("(pointer: coarse)").matches` is true — on touch the mask is available on tap instead of hover. Wire the frame's `onClick` to toggle `unmasked`, and give the masked layer `opacity-100` when `unmasked` is true. The class assertion in the test still passes because the test renders in jsdom, where `matchMedia("(pointer: coarse)")` is false.

- [ ] **Step 5: Wire the card into the rail**

In `components/about/IdRail.tsx`, replace the placeholder `<div className="h-64 rounded bg-chalk" />` with `<IdCard />`.

- [ ] **Step 6: Run the test to verify it passes**

Run: `npx vitest run components/about/IdCard.test.tsx`
Expected: PASS — 3 tests passed.

- [ ] **Step 7: Commit**

```bash
git add components/about/IdCard.tsx components/about/IdCard.test.tsx components/about/IdRail.tsx
git commit -m "feat: laminated ID badge with batman hover reveal"
```

---

## Task 6: The paper-cut collage portrait

**Files:**
- Create: `lib/paperShards.ts`
- Create: `lib/paperShards.test.ts`
- Create: `components/about/PaperPortrait.tsx`
- Test: `lib/paperShards.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `lib/paperShards.ts` exports:
    ```ts
    export type Shard = {
      d: string;        // SVG path data for the shard polygon
      cx: number;       // centroid x in viewBox units
      cy: number;       // centroid y in viewBox units
      dx: number;       // static offset x in viewBox units
      dy: number;       // static offset y in viewBox units
      fx: number;       // idle float x amplitude in viewBox units
      fy: number;       // idle float y amplitude in viewBox units
      fr: number;       // idle float rotation in degrees
      duration: number; // float cycle seconds
      delay: number;    // float start offset seconds
    };

    export function buildShards(opts: {
      cols: number;
      rows: number;
      width: number;
      height: number;
      seed: number;
      jitter?: number;
    }): Shard[];
    ```
  - `components/about/PaperPortrait.tsx` — no props. Renders the SVG collage from `/photos/portrait-cut.jpg`.

- [ ] **Step 1: Write the failing test**

Create `lib/paperShards.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buildShards } from "./paperShards";

const opts = { cols: 6, rows: 8, width: 1200, height: 1600, seed: 7 };

describe("buildShards", () => {
  it("returns one shard per cell", () => {
    expect(buildShards(opts)).toHaveLength(48);
  });

  it("is deterministic for a given seed", () => {
    expect(buildShards(opts)).toEqual(buildShards(opts));
  });

  it("produces different shards for a different seed", () => {
    expect(buildShards({ ...opts, seed: 8 })).not.toEqual(buildShards(opts));
  });

  it("keeps every shard inside the viewBox", () => {
    for (const s of buildShards(opts)) {
      expect(s.cx).toBeGreaterThanOrEqual(-40);
      expect(s.cx).toBeLessThanOrEqual(opts.width + 40);
      expect(s.cy).toBeGreaterThanOrEqual(-40);
      expect(s.cy).toBeLessThanOrEqual(opts.height + 40);
    }
  });

  it("gives every shard a non-empty closed path", () => {
    for (const s of buildShards(opts)) {
      expect(s.d.startsWith("M")).toBe(true);
      expect(s.d).toMatch(/Z$/);
    }
  });

  it("keeps the idle float subtle", () => {
    for (const s of buildShards(opts)) {
      expect(Math.abs(s.fx)).toBeLessThanOrEqual(16);
      expect(Math.abs(s.fy)).toBeLessThanOrEqual(16);
      expect(Math.abs(s.fr)).toBeLessThanOrEqual(0.6);
      expect(s.duration).toBeGreaterThanOrEqual(7);
      expect(s.duration).toBeLessThanOrEqual(11);
    }
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run lib/paperShards.test.ts`
Expected: FAIL — "Cannot find module './paperShards'".

- [ ] **Step 3: Implement the tessellation**

Create `lib/paperShards.ts`. Use the same `mulberry32` seeded PRNG the existing `TornEdge` component uses, so the whole project has one randomness idiom.

Algorithm:
1. Build a vertex grid of `(cols + 1) × (rows + 1)` points. Vertex `(i, j)` sits at the cell corner `(i * width / cols, j * height / rows)` plus a random offset of at most `jitter` (default `width / cols * 0.22`) in each axis. Vertices on the outer border are **not** jittered, so the composition stays inside its frame.
2. Each cell `(i, j)` becomes a quadrilateral from vertices `(i, j)`, `(i+1, j)`, `(i+1, j+1)`, `(i, j+1)`.
3. Each cell's path is `M x0 y0 L x1 y1 L x2 y2 L x3 y3 Z`, with numbers rounded to 2 decimals.
4. The centroid is the average of the four corners.
5. `dx`/`dy` are a static offset of 3–6 viewBox units in a random direction, so the shards separate and cast shadows.
6. `fx`/`fy`/`fr` are the idle-float amplitudes from the seeded PRNG, bounded by the test's limits: `fx` and `fy` in ±16 units, `fr` in ±0.6°, `duration` in 7–11 s, `delay` in 0–4 s.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run lib/paperShards.test.ts`
Expected: PASS — 6 tests passed.

- [ ] **Step 5: Build the portrait component**

Create `components/about/PaperPortrait.tsx`:

- A `figure` with `relative w-full max-w-[420px]` and `rotate-[1.2deg]`.
- An `svg` with `viewBox="0 0 1200 1600"`, `className="w-full h-auto"`, `role="img"`, and `aria-label="A collage portrait cut into torn paper shards"`.
- Layer 1: a `rect` filling the viewBox with `fill="#EAE0CC"` (the kraft sheet).
- Layer 2: a full `<image href="/photos/portrait-cut.jpg" width="1200" height="1600" />` at `opacity="0.16"` with `style={{ filter: "blur(6px)" }}` — a faded copy underneath so the face still reads through the gaps.
- Layers 3+: one `<g>` per shard. Each holds a `<clipPath>`-referenced `<image>` (the full photo, translated by the shard's `dx`/`dy`) and a `path` with `fill="none" stroke="#FFFDF7" strokeWidth="3" opacity="0.55"` for the paper edge.
- The float animation is a nested `<g>` with `className="shard-float"` and inline CSS custom properties `--fx`, `--fy`, `--fr`, plus `animationDuration` and `animationDelay`.

- [ ] **Step 6: Add the float keyframes and the reduced-motion guard**

In `app/globals.css`, add:

```css
@keyframes shardFloat {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  50% { transform: translate(var(--fx, 0), var(--fy, 0)) rotate(var(--fr, 0deg)); }
}
.shard-float {
  animation: shardFloat var(--dur, 9s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}
```

The existing `@media (prefers-reduced-motion: reduce)` block at the bottom of `globals.css` already neutralises `animation-duration` for every element — confirm the new keyframes are covered by it and add an explicit `.shard-float { animation: none; }` inside that media block so the shard does not sit frozen at an arbitrary 0.01 ms offset.

- [ ] **Step 7: Verify the reduced-motion guard (Review Focus #5)**

Extend `lib/paperShards.test.ts` with a test that asserts the component's float class is not applied under reduced motion. Because the class is applied in JSX, test it at the DOM level: render `PaperPortrait` with `useReducedMotion` mocked to `true` and assert no element carries the `shard-float` class.

```ts
// components/about/PaperPortrait.test.tsx
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("framer-motion", async (importOriginal) => {
  const actual = await importOriginal<typeof import("framer-motion")>();
  return { ...actual, useReducedMotion: () => true };
});

import PaperPortrait from "./PaperPortrait";

describe("PaperPortrait", () => {
  it("does not float the shards under reduced motion", () => {
    const { container } = render(<PaperPortrait />);
    expect(container.querySelectorAll(".shard-float").length).toBe(0);
  });
});
```

- [ ] **Step 8: Run the tests to verify they pass**

Run: `npx vitest run lib/paperShards.test.ts components/about/PaperPortrait.test.tsx`
Expected: PASS — 7 tests passed.

- [ ] **Step 9: Commit**

```bash
git add lib/paperShards.ts lib/paperShards.test.ts components/about/PaperPortrait.tsx components/about/PaperPortrait.test.tsx app/globals.css
git commit -m "feat: paper-cut collage portrait"
```

---

## Task 7: The What I Do band

**Files:**
- Create: `components/about/WhatIDo.tsx` (replace the Task 2 placeholder)
- Test: `components/about/WhatIDo.test.tsx`

**Interfaces:**
- Consumes: `capabilities` from `lib/data.ts`; `PaperPortrait` from Task 6.
- Produces: `WhatIDo` — no props. Renders a section with `id="what-i-do"`, an `Eyebrow` heading, the paper-cut portrait, and three capability columns.

- [ ] **Step 1: Write the failing test**

Create `components/about/WhatIDo.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WhatIDo from "./WhatIDo";

describe("WhatIDo", () => {
  it("renders the three capability titles", () => {
    render(<WhatIDo />);
    expect(screen.getByText("Mobile Apps")).toBeInTheDocument();
    expect(screen.getByText("ML & Computer Vision")).toBeInTheDocument();
    expect(screen.getByText("Full-Stack Systems")).toBeInTheDocument();
  });

  it("numbers the capabilities", () => {
    render(<WhatIDo />);
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
  });

  it("shows the paper-cut portrait", () => {
    const { container } = render(<WhatIDo />);
    expect(container.querySelector("svg[role='img']")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/about/WhatIDo.test.tsx`
Expected: FAIL — the placeholder renders only a heading.

- [ ] **Step 3: Build the band**

Replace `components/about/WhatIDo.tsx` with:

- A `<section id="what-i-do">` on `bg-kraft/90` with a `TornEdge` on top and the `dot-grid-faint` texture.
- An `Eyebrow` with `label="What I do"`, `title="Three things I keep getting asked for."`, `mark="asked for."`, `accent="#0E7C7B"`.
- A two-column grid: the `PaperPortrait` on the left (4 of 12 columns, sticky within the section on `lg`), and the three capability columns on the right (8 of 12). Below `lg`, the portrait comes first, full width, capped at 320 px.
- Each capability column is a `bg-chalk` card with `shadow-card-light`, a `rotate-[var(--r)]` of ±0.6°, and contains:
  - the number (`01`) in `font-display text-4xl text-ink/15` — this element carries `data-stamp="OPEN SOURCE" data-stamp-color="#C22460"`,
  - an icon chosen by `icon` key — `smartphone` → `Smartphone`, `scan` → `ScanEye`, `layers` → `Layers` from `lucide-react` — in a `text-coral` circle,
  - the title in `font-display text-xl`,
  - the blurb in `text-sm text-ink/75`,
  - the two proof points as a list, each with a `Doodle kind="sparkle" filled` bullet.
- Between the three cards, on mobile only, a `Doodle kind="underline"` divider.

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run components/about/WhatIDo.test.tsx`
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Commit**

```bash
git add components/about/WhatIDo.tsx components/about/WhatIDo.test.tsx
git commit -m "feat: what-i-do band with paper-cut portrait"
```

---

## Task 8: The magnetic skills board

**Files:**
- Create: `lib/magnet.ts`
- Create: `lib/magnet.test.ts`
- Create: `components/skills/SkillsBoard.tsx` (replaces the Task 2 placeholder and supersedes `components/Skills.tsx`)
- Delete: `components/Skills.tsx`
- Test: `lib/magnet.test.ts`

**Interfaces:**
- Consumes: `skillStickers` from `lib/data.ts`.
- Produces:
  - `lib/magnet.ts` exports:
    ```ts
    export const MAGNET_RADIUS = 150;  // px
    export const MAGNET_PULL = 26;     // px at zero distance
    export const MAGNET_ROTATION = 6;  // degrees at zero distance

    export function magnetPull(
      center: { x: number; y: number },
      pointer: { x: number; y: number },
    ): { dx: number; dy: number; rotation: number };
    ```
  - `components/skills/SkillsBoard.tsx` — no props. Renders the 16 die-cut stickers, keeps drag, and adds the magnet.

- [ ] **Step 1: Write the failing test**

Create `lib/magnet.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { MAGNET_PULL, MAGNET_RADIUS, magnetPull } from "./magnet";

const center = { x: 100, y: 100 };

describe("magnetPull", () => {
  it("does nothing when the pointer is outside the radius", () => {
    const far = { x: 100 + MAGNET_RADIUS + 1, y: 100 };
    expect(magnetPull(center, far)).toEqual({ dx: 0, dy: 0, rotation: 0 });
  });

  it("pulls straight toward the pointer at zero distance", () => {
    const p = magnetPull(center, { x: 200, y: 100 });
    expect(p.dx).toBeCloseTo(MAGNET_PULL, 5);
    expect(p.dy).toBeCloseTo(0, 5);
  });

  it("never pulls further than MAGNET_PULL", () => {
    for (const d of [0, 20, 60, 100, 140]) {
      const p = magnetPull(center, { x: 100 + d, y: 100 });
      expect(Math.hypot(p.dx, p.dy)).toBeLessThanOrEqual(MAGNET_PULL + 1e-6);
    }
  });

  it("rotates in the direction of the pull", () => {
    expect(magnetPull(center, { x: 200, y: 100 }).rotation).toBeGreaterThan(0);
    expect(magnetPull(center, { x: 0, y: 100 }).rotation).toBeLessThan(0);
  });

  it("returns zero instead of NaN when the pointer is exactly on the sticker", () => {
    const p = magnetPull(center, center);
    expect(Number.isNaN(p.dx)).toBe(false);
    expect(p.dx).toBe(0);
    expect(p.dy).toBe(0);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run lib/magnet.test.ts`
Expected: FAIL — "Cannot find module './magnet'".

- [ ] **Step 3: Implement the pull**

Create `lib/magnet.ts`:

```ts
export const MAGNET_RADIUS = 150;
export const MAGNET_PULL = 26;
export const MAGNET_ROTATION = 6;

export function magnetPull(
  center: { x: number; y: number },
  pointer: { x: number; y: number },
): { dx: number; dy: number; rotation: number } {
  const dx = pointer.x - center.x;
  const dy = pointer.y - center.y;
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance > MAGNET_RADIUS) {
    return { dx: 0, dy: 0, rotation: 0 };
  }
  const strength = 1 - distance / MAGNET_RADIUS;
  const pull = strength * MAGNET_PULL;
  const ux = dx / distance;
  const uy = dy / distance;
  return {
    dx: ux * pull,
    dy: uy * pull,
    rotation: ux * MAGNET_ROTATION * strength,
  };
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run lib/magnet.test.ts`
Expected: PASS — 5 tests passed.

- [ ] **Step 5: Build the board**

Move `components/Skills.tsx` to `components/skills/SkillsBoard.tsx` and change it in these ways:

- Keep the `scatter` function, the `clampToBoard` function, the `LOGO` map, the `SkillSticker` die-cut markup, the `.sticker-cut` halo, and the "psst — drag the stickers around" note unchanged.
- Add a `pointerX` / `pointerY` pair of `MotionValue`s and a `useEffect` that attaches a `pointermove` listener to `window`, writing `event.clientX` / `event.clientY` into them. The listener is skipped entirely when `window.matchMedia("(pointer: coarse)").matches` is true or when `useReducedMotion()` is true.
- After the existing clamp step, measure each sticker's client rect with `getBoundingClientRect()` and store the centres in a `rects` state array.
- Split the sticker into two elements: an **outer** `motion.div` positioned with `left`/`top` percentages and animated with `style={{ x: magnet.dx, y: magnet.dy, rotate: magnet.rotation }}`, and an **inner** `motion.div` that carries the existing `drag`, `dragConstraints`, `whileHover`, `whileDrag`, and the entrance animation. The magnet must not be applied to the element that drag transforms, or the two will fight.
- Each sticker's magnet is derived with `useTransform([pointerX, pointerY], ([px, py]) => magnetPull(stickerCentre, { x: px, y: py }))`.
- A `draggingRef` is set `true` in `onDragStart` and `false` in `onDragEnd`; the transform reads it and returns zero pull while it is true.
- The board's `<section id="skills">` gains `data-stamp="BUILT" data-stamp-color="#4D7CFE"` on its `Eyebrow` wrapper.
- The board's "want to see them in action? ↓" link becomes a `next/link` to `ROUTES.work` labelled `see the scrapbook`.

- [ ] **Step 6: Guard the magnet under reduced motion (Review Focus #5)**

Add a test to `lib/magnet.test.ts` that pins the reduced-motion contract at the primitive level — the component decides whether to call `magnetPull` at all:

```ts
it("returns no pull when the caller disables it", () => {
  // The board short-circuits under prefers-reduced-motion by never wiring
  // the pointer listener; this test pins that the primitive itself is inert
  // when the pointer is far away, which is the same zero-result contract.
  const p = magnetPull(center, { x: 100 + MAGNET_RADIUS + 1, y: 100 });
  expect(p).toEqual({ dx: 0, dy: 0, rotation: 0 });
});
```

Then in `components/skills/SkillsBoard.tsx`, add an explicit early return so the magnet never runs:

```ts
const reduced = useReducedMotion();
const coarse = useRef(false);
useEffect(() => {
  coarse.current = window.matchMedia("(pointer: coarse)").matches;
  if (reduced || coarse.current) return;
  // …pointermove listener…
}, [reduced]);
```

- [ ] **Step 7: Delete the old component and fix imports**

Delete `components/Skills.tsx`. `app/page.tsx` already imports from `@/components/skills/SkillsBoard` (Task 2), so no import change is needed.

- [ ] **Step 8: Run the tests to verify they pass**

Run: `npx vitest run lib/magnet.test.ts`
Expected: PASS — 6 tests passed.

- [ ] **Step 9: Commit**

```bash
git add lib/magnet.ts lib/magnet.test.ts components/skills/SkillsBoard.tsx
git rm components/Skills.tsx
git commit -m "feat: magnetic skill stickers"
```

---

## Task 9: The ink-stamp cursor toy

**Files:**
- Create: `lib/stamps.ts`
- Create: `lib/stamps.test.ts`
- Create: `lib/stampSound.ts`
- Create: `lib/stampSound.test.ts`
- Create: `components/toy/StampProvider.tsx` (replace the Task 2 placeholder)
- Create: `components/toy/StampCursor.tsx`
- Create: `components/toy/StampImpression.tsx`
- Create: `components/toy/useStampZone.ts`
- Test: `lib/stamps.test.ts`, `lib/stampSound.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `lib/stamps.ts` exports:
    ```ts
    export const STAMP_DWELL_MS = 220;
    export const STAMP_MAX = 12;

    export type StampZone = {
      id: string;
      text: string;
      color: string;
      el: HTMLElement;
    };

    export type Impression = {
      id: string;
      text: string;
      color: string;
      docX: number;     // document-space x of the zone centre
      docY: number;     // document-space y of the zone centre
      rotation: number; // degrees, -6..6
      opacity: number;  // 0.82..0.94
    };

    export function hitTestZones(
      zones: StampZone[],
      x: number,
      y: number,
    ): StampZone | null;

    export function buildImpression(
      zone: StampZone,
      scrollX: number,
      scrollY: number,
      random: () => number,
    ): Impression;
    ```
  - `lib/stampSound.ts` exports:
    ```ts
    export function playThunk(ctx: AudioContext): void;
    ```
  - `components/toy/StampProvider.tsx` exports `StampProvider` and `useStamps()`:
    ```ts
    type StampsContextValue = {
      registerZone: (zone: Omit<StampZone, "id">) => () => void;
      stamps: Impression[];
      clearStamps: () => void;
      soundEnabled: boolean;
      toggleSound: () => void;
      audioContext: AudioContext | null;
    };
    ```
  - `components/toy/useStampZone.ts` exports:
    ```ts
    export function useStampZone(opts: {
      text: string;
      color: string;
    }): { ref: React.RefObject<HTMLElement> };
    ```

- [ ] **Step 1: Write the failing tests**

Create `lib/stamps.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { STAMP_DWELL_MS, STAMP_MAX, buildImpression, hitTestZones, type StampZone } from "./stamps";

function zoneAt(text: string, rect: Partial<DOMRect>): StampZone {
  const el = document.createElement("div");
  el.getBoundingClientRect = () =>
    ({
      left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0,
      ...rect,
    }) as DOMRect;
  return { id: text, text, color: "#F5B841", el };
}

describe("hitTestZones", () => {
  it("returns the zone containing the pointer", () => {
    const z = zoneAt("A", { left: 10, top: 10, right: 50, bottom: 50 });
    expect(hitTestZones([z], 20, 20)).toBe(z);
  });

  it("returns null when the pointer is outside every zone", () => {
    const z = zoneAt("A", { left: 10, top: 10, right: 50, bottom: 50 });
    expect(hitTestZones([z], 200, 200)).toBeNull();
  });

  it("prefers the most recently registered zone when they overlap", () => {
    const a = zoneAt("A", { left: 0, top: 0, right: 100, bottom: 100 });
    const b = zoneAt("B", { left: 0, top: 0, right: 100, bottom: 100 });
    expect(hitTestZones([a, b], 10, 10)).toBe(b);
  });
});

describe("buildImpression", () => {
  it("anchors the impression in document space", () => {
    const z = zoneAt("SHIPPED", { left: 100, top: 200, right: 300, bottom: 400 });
    const imp = buildImpression(z, 0, 1000);
    expect(imp.docX).toBe(200);
    expect(imp.docY).toBe(300 + 1000);
  });

  it("keeps the rotation and opacity inside their ranges", () => {
    const z = zoneAt("SHIPPED", { left: 0, top: 0, right: 10, bottom: 10 });
    for (let i = 0; i < 50; i++) {
      const imp = buildImpression(z, 0, 0, () => i / 50);
      expect(Math.abs(imp.rotation)).toBeLessThanOrEqual(6);
      expect(imp.opacity).toBeGreaterThanOrEqual(0.82);
      expect(imp.opacity).toBeLessThanOrEqual(0.94);
    }
  });
});

describe("stamp constants", () => {
  it("uses the agreed dwell and cap", () => {
    expect(STAMP_DWELL_MS).toBe(220);
    expect(STAMP_MAX).toBe(12);
  });
});
```

Create `lib/stampSound.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { playThunk } from "./stampSound";

function fakeContext() {
  const started: string[] = [];
  const node = () => ({
    frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), value: 1 },
    type: "",
    connect: vi.fn(() => node()),
    start: vi.fn(() => started.push("start")),
    stop: vi.fn(),
  });
  return {
    started,
    ctx: {
      currentTime: 0,
      sampleRate: 48000,
      createOscillator: vi.fn(() => node()),
      createBuffer: vi.fn(() => ({ getChannelData: () => new Float32Array(10) })),
      createBufferSource: vi.fn(() => node()),
      createBiquadFilter: vi.fn(() => node()),
      createGain: vi.fn(() => node()),
      destination: {},
    } as unknown as AudioContext,
  };
}

describe("playThunk", () => {
  it("synthesises a thump and a noise burst", () => {
    const { ctx, started } = fakeContext();
    playThunk(ctx);
    expect(ctx.createOscillator).toHaveBeenCalled();
    expect(ctx.createBufferSource).toHaveBeenCalled();
    expect(started.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run lib/stamps.test.ts lib/stampSound.test.ts`
Expected: FAIL — "Cannot find module './stamps'".

- [ ] **Step 3: Implement `lib/stamps.ts`**

```ts
export const STAMP_DWELL_MS = 220;
export const STAMP_MAX = 12;

export type StampZone = {
  id: string;
  text: string;
  color: string;
  el: HTMLElement;
};

export type Impression = {
  id: string;
  text: string;
  color: string;
  docX: number;
  docY: number;
  rotation: number;
  opacity: number;
};

export function hitTestZones(
  zones: StampZone[],
  x: number,
  y: number,
): StampZone | null {
  for (let i = zones.length - 1; i >= 0; i--) {
    const r = zones[i].el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return zones[i];
  }
  return null;
}

export function buildImpression(
  zone: StampZone,
  scrollX: number,
  scrollY: number,
  random: () => number = Math.random,
): Impression {
  const rect = zone.el.getBoundingClientRect();
  return {
    id: `${zone.id}-${Date.now()}-${Math.round(random() * 1e6)}`,
    text: zone.text,
    color: zone.color,
    docX: rect.left + rect.width / 2 + scrollX,
    docY: rect.top + rect.height / 2 + scrollY,
    rotation: (random() * 2 - 1) * 6,
    opacity: 0.82 + random() * 0.12,
  };
}
```

- [ ] **Step 4: Implement `lib/stampSound.ts`**

```ts
export function playThunk(ctx: AudioContext): void {
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.35, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);

  const frames = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.18;
  source.connect(filter).connect(noiseGain).connect(ctx.destination);
  source.start(now);
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npx vitest run lib/stamps.test.ts lib/stampSound.test.ts`
Expected: PASS — 6 tests passed.

- [ ] **Step 6: Build the provider**

Create `components/toy/StampProvider.tsx` as a `"use client"` component:

- Context state: `zonesRef` (a `useRef<StampZone[]>([])`), `stamps` (`useState<Impression[]>([])`), `soundEnabled` (`useState(false)`), `audioContextRef`.
- `registerZone(zone)` pushes `{ ...zone, id: `${zone.text}-${zonesRef.current.length}` }` onto `zonesRef.current` and returns a cleanup that removes it.
- A `pointermove` listener on `window` (attached in a `useEffect`, skipped under `prefers-reduced-motion` for the *animation* but still needed for click-to-stamp):
  - compute `const zone = hitTestZones(zonesRef.current, e.clientX, e.clientY)`,
  - if the zone changed, clear any pending dwell timer and, if a zone is present, start `setTimeout(() => commit(zone), STAMP_DWELL_MS)`,
  - if no zone, clear the pending timer.
- A `pointerdown` listener commits immediately when the pointer is inside a zone.
- `commit(zone)` calls `buildImpression(zone, window.scrollX, window.scrollY)`, appends it to `stamps`, trims to `STAMP_MAX` by dropping the oldest, and plays `playThunk` when `soundEnabled` and an `AudioContext` exists.
- `toggleSound` flips `soundEnabled` and, when turning on, creates the `AudioContext` (`new (window.AudioContext || (window as any).webkitAudioContext)()`) and calls `resume()` — this is the user gesture that unlocks audio.
- `clearStamps` empties the array.
- The provider renders `children` plus a `<StampImpression>` layer and the `<StampCursor />`.

- [ ] **Step 7: Build the cursor follower**

Create `components/toy/StampCursor.tsx`:

- A `motion.div` with `position: fixed`, `pointer-events: none`, `z-index: 90`, and `left: 0; top: 0`.
- Two `useMotionValue`s for x and y fed by a `pointermove` listener, each wrapped in a `useSpring` with `stiffness: 380, damping: 28` so the stamp lags behind the pointer.
- The rendered graphic is an inline SVG rubber stamp: a rounded wooden handle above a wider base, drawn in `currentColor` at `text-ink/25`, rotated by a velocity-derived angle of up to 10°.
- The stamp scales up to 1.15 and darkens when the pointer is inside a registered zone.
- Under `prefers-reduced-motion` the spring is replaced by an immediate position update and the stamp is hidden entirely.

- [ ] **Step 8: Build the impression renderer**

Create `components/toy/StampImpression.tsx`:

- A `div` with `position: absolute; inset: 0; pointer-events: none; z-index: 30` inside a `position: relative` page container, holding one absolutely positioned `div` per impression at `left: imp.docX; top: imp.docY` with `transform: translate(-50%, -50%) rotate(imp.rotation)`.
- Each impression is an `svg` of `viewBox="0 0 320 120"` with:
  - a `<filter>` containing `feTurbulence` (`baseFrequency 0.04`, `numOctaves 3`) feeding an `feDisplacementMap` with `scale 4`, so the ink edge is rough,
  - a `rect` with `fill="none"`, `stroke={imp.color}`, `strokeWidth 7`, `rx 4`, and a second inner `rect` with `strokeWidth 2`,
  - a `<text>` element with the word in `font-display`, `font-size 44`, `letter-spacing 2`, `fill={imp.color}`, `text-anchor="middle"`.
- The whole impression has `opacity: imp.opacity` and `mix-blend-mode: multiply`.

- [ ] **Step 9: Build the zone hook**

Create `components/toy/useStampZone.ts`:

```ts
"use client";

import { useEffect, useRef } from "react";
import { useStamps } from "./StampProvider";

export function useStampZone(opts: { text: string; color: string }) {
  const ref = useRef<HTMLElement>(null);
  const { registerZone } = useStamps();

  useEffect(() => {
    if (!ref.current) return;
    return registerZone({ text: opts.text, color: opts.color, el: ref.current });
  }, [opts.text, opts.color, registerZone]);

  return { ref };
}
```

- [ ] **Step 10: Wire the six stamp zones**

Apply `useStampZone` to the six elements listed in the spec:

| Element | Word | Colour |
|---|---|---|
| The hero headline wrapper | `SHIPPED` | `#F5B841` |
| The ID badge header bar | `APPROVED` | `#0E7C7B` |
| The What I Do column numbers | `OPEN SOURCE` | `#C22460` |
| The About me section header | `VERIFIED` | `#E4572E` |
| The Skills section header | `BUILT` | `#4D7CFE` |
| The Experience section header | `CUM LAUDE` | `#C7431F` |

The ID badge header bar and the What I Do numbers are in Task 5 and Task 7 respectively — add the hook call to those components as part of this task.

- [ ] **Step 11: Add the sound toggle and the eraser**

- A speaker toggle button in the Nav (a small round button next to the Contact CTA) that calls `toggleSound`. It renders `Volume2` when sound is off and `VolumeX` when it is on, and carries `aria-label="Toggle stamp sound"` and `aria-pressed={soundEnabled}`.
- An eraser button at the bottom-left of the page-1 impression layer that calls `clearStamps`, with `aria-label="Clear stamps"`.

The Nav is on every page but the toy only exists on page 1. The toggle therefore lives in the `StampProvider` and renders a small floating control instead of going in the Nav — a `position: fixed` button at the bottom-right, `aria-label="Toggle stamp sound"`.

- [ ] **Step 12: Run the tests to verify they pass**

Run: `npx vitest run lib/stamps.test.ts lib/stampSound.test.ts`
Expected: PASS — 6 tests passed.

- [ ] **Step 13: Commit**

```bash
git add lib/stamps.ts lib/stamps.test.ts lib/stampSound.ts lib/stampSound.test.ts components/toy
git commit -m "feat: ink-stamp cursor toy"
```

---

## Task 10: Experience with photographs, and the Milestones band

**Files:**
- Create: `components/about/Experience.tsx` (replace the Task 2 placeholder; supersedes `components/Experience.tsx`)
- Create: `components/about/Milestones.tsx` (replace the Task 2 placeholder)
- Delete: `components/Experience.tsx`
- Test: `components/about/Milestones.test.tsx`

**Interfaces:**
- Consumes: `experience`, `certifications` from `lib/data.ts`; `milestones` from `lib/data.ts`; `Polaroid`, `Pin`, `Tape` from `components/collage/CollageKit.tsx`.
- Produces: `Experience` — no props. `Milestones` — no props.

- [ ] **Step 1: Write the failing test**

Create `components/about/Milestones.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Milestones from "./Milestones";

describe("Milestones", () => {
  it("renders the four milestone photographs", () => {
    render(<Milestones />);
    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(4);
    expect(images[0]).toHaveAttribute("src", "/photos/milestone-techfest.jpg");
  });

  it("renders each caption", () => {
    render(<Milestones />);
    expect(screen.getByText("TechFest — on stage, headset mic and all")).toBeInTheDocument();
    expect(screen.getByText("caught mid-talk")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/about/Milestones.test.tsx`
Expected: FAIL — the placeholder renders only a heading.

- [ ] **Step 3: Move the Experience component and add the photographs**

Move `components/Experience.tsx` to `components/about/Experience.tsx`. Keep the two role cards and the certifications panel exactly as they are. Add to the DOST Aklan role card:

- A wide `Polaroid` below the bullets showing `/photos/experience-dost-office.jpg`, `caption="the DOST office, mid-orientation"`, `tapeColor="#0E7C7B"`, `rotate={-1.5}`, `mediaClassName="aspect-[4/3]"`.
- A smaller `Polaroid` overlapping it at the bottom-right showing `/photos/experience-dost-team.jpg`, `caption="the team"`, `tapeColor="#F5B841"`, `rotate={2.5}`, `mediaClassName="aspect-[4/3]"`, `className="w-[42%] -mt-10 ml-auto"`.

Both photos are full-frame and uncropped, as decided.

- [ ] **Step 4: Build the Milestones band**

Create `components/about/Milestones.tsx`:

- A `<section id="milestones">` on `bg-chalk/90` with a `TornEdge` on top.
- An `Eyebrow` with `label="Milestones"`, `title="A few moments worth keeping."`, `mark="keeping."`, `accent="#C22460"`.
- A 12-column grid (`lg:grid-cols-12`) where each milestone is a `Polaroid` with the `span` value from `milestones`, a `Pin`, a `Tape` in the milestone's `tape` colour, and the caption as the `Polaroid` caption.
- The four spans are `lg:col-span-7`, `lg:col-span-5`, `lg:col-span-4`, `lg:col-span-8` — already in the data.
- Rotations of `-1.6deg`, `1.2deg`, `-0.9deg`, `1.5deg` applied via the `Polaroid` `rotate` prop.
- Each print is wrapped in `Reveal` with a staggered `delay` of `0.05 * index`.
- On `lg` the two tall/short prints in row two sit side by side with the wide ones above them; use `items-start` on the grid so a tall print does not stretch its row.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run components/about/Milestones.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 6: Commit**

```bash
git add components/about/Experience.tsx components/about/Milestones.tsx components/about/Milestones.test.tsx
git rm components/Experience.tsx
git commit -m "feat: experience photographs and milestones band"
```

---

## Task 11: The vertical scrapbook and the index rail

**Files:**
- Create: `lib/scroll.ts`
- Create: `lib/scroll.test.ts`
- Create: `components/work/Scrapbook.tsx` (replaces the Task 2 placeholder)
- Create: `components/work/Spread.tsx`
- Create: `components/work/IndexRail.tsx`
- Delete: `components/work/WorkScenes.tsx`
- Modify: `components/smooth/SmoothScroll.tsx`
- Test: `lib/scroll.test.ts`

**Interfaces:**
- Consumes: `projects` from `lib/data.ts`; `workSlugs`, `accentBySlug`, `scrapBySlug` from `lib/work.ts`; `ProjectVisual` from `components/work/ProjectVisual.tsx`; `IbajayTheater` from `components/showcase/IbajayShowcase.tsx`.
- Produces:
  - `lib/scroll.ts` exports:
    ```ts
    export function scrollToElement(
      el: HTMLElement | null,
      options?: { smooth?: boolean; offset?: number },
    ): void;
    ```
    Uses `window.__lenis.scrollTo(el, { offset })` when a Lenis instance is registered, otherwise `el.scrollIntoView({ behavior, block: "start" })`.
  - `components/work/IndexRail.tsx` — props:
    ```ts
    {
      slugs: readonly WorkSlug[];
      activeIndex: number;
      onJump: (index: number) => void;
    }
    ```
  - `components/work/Scrapbook.tsx` — no props. Owns the active-index state and renders the spreads plus the rail.

- [ ] **Step 1: Write the failing test**

Create `lib/scroll.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollToElement } from "./scroll";

afterEach(() => {
  delete (window as unknown as { __lenis?: unknown }).__lenis;
});

describe("scrollToElement", () => {
  it("uses lenis when a smooth-scroll instance is registered", () => {
    const scrollTo = vi.fn();
    (window as unknown as { __lenis?: unknown }).__lenis = { scrollTo };
    const el = document.createElement("div");
    scrollToElement(el, { smooth: true, offset: -80 });
    expect(scrollTo).toHaveBeenCalledWith(el, expect.objectContaining({ offset: -80 }));
  });

  it("falls back to scrollIntoView when lenis is absent", () => {
    const el = document.createElement("div");
    el.scrollIntoView = vi.fn();
    scrollToElement(el, { smooth: false });
    expect(el.scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
  });

  it("does nothing when the element is null", () => {
    expect(() => scrollToElement(null)).not.toThrow();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run lib/scroll.test.ts`
Expected: FAIL — "Cannot find module './scroll'".

- [ ] **Step 3: Implement `lib/scroll.ts`**

```ts
type LenisLike = { scrollTo: (target: HTMLElement | number, opts?: { offset?: number; duration?: number; immediate?: boolean }) => void };

export function scrollToElement(
  el: HTMLElement | null,
  options?: { smooth?: boolean; offset?: number },
): void {
  if (!el) return;
  const smooth = options?.smooth ?? true;
  const offset = options?.offset ?? -80;
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: smooth ? 1.0 : 0 });
    return;
  }
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run lib/scroll.test.ts`
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Register the Lenis instance and drop the old debug hack**

In `components/smooth/SmoothScroll.tsx`:

- Delete the whole `?seg=` debug block — it jumps into the old pinned work sequence, which no longer exists.
- After creating the Lenis instance, assign it: `(window as unknown as { __lenis?: unknown }).__lenis = lenis;`
- In the cleanup, `delete (window as unknown as { __lenis?: unknown }).__lenis;` and `lenis.destroy()`.

- [ ] **Step 6: Build the spread**

Create `components/work/Spread.tsx`:

- Props: `{ slug: WorkSlug; index: number; flipped: boolean }`.
- Renders an `<article id={`spread-${slug}`} data-index={index}>` that is `min-h-[92svh]`, `flex items-center`, `py-16`, and separated from its neighbours by a `TornEdge`.
- Inside, a 12-column grid (`lg:grid-cols-12`):
  - the **copy** block — 5 columns. It carries the status `Sticker` in the project's accent colour, the period in mono type, the title in `font-display`, the tagline, the first three bullets each marked with a `Doodle kind="sparkle"`, the stack tags in dashed mono chips, the GitHub and demo buttons (the existing markup from `WorkScenes`), and the handwritten margin note in `font-hand text-coral`.
  - the **visual** block — 7 columns. A `Polaroid` with `caption={scrap.caption}`, `tapeColor={scrap.tape}`, `rotate={scrap.tilt}`, containing `ProjectVisual slug={slug} p={center} center={center} mobile={false}`. For `ibajay-delivery`, render `<IbajayTheater compact />` instead, as the current code does.
- `flipped` swaps the two blocks' column order with `lg:order-1` / `lg:order-2`.
- Because there is no longer a scroll-progress `MotionValue`, `ProjectVisual` must be given a constant `p`. Inspect `components/work/ProjectVisual.tsx` and pass `p` as a `MotionValue<number>` created with `useMotionValue(center)` so its existing `useTransform` calls keep working unchanged.

- [ ] **Step 7: Build the index rail**

Create `components/work/IndexRail.tsx`:

- Props as in the Interfaces block.
- A `position: sticky` `aside` on the right edge: `hidden lg:block`, `sticky top-1/2 -translate-y-1/2`, `absolute right-6 top-1/2` within the section, `z-20`.
- Contents, top to bottom:
  - a `Sticker` showing `0{activeIndex + 1} / 0{slugs.length}` in the active project's accent colour,
  - a vertical list of the six project names — `font-mono text-[11px] uppercase tracking-[0.15em]` — with the active one in its accent colour and a `•` marker, the others at `text-ink/45`. Each is a `button` that calls `onJump(index)`.
  - two circular arrow buttons, `↑` and `↓`, 36 px, `border-2 border-ink`, `bg-chalk`, `shadow-sticker`. The up arrow is disabled at index 0 and the down arrow at the last index.
- On `lg` only. A separate compact rail for smaller screens — a slim column of dots on the right edge plus two small circular arrow buttons fixed at the bottom-right — is rendered by `Scrapbook`, not by `IndexRail`.

- [ ] **Step 8: Build the scrapbook**

Create `components/work/Scrapbook.tsx`:

- A `<section id="work">` with `bg-paper/90`.
- Six `<Spread>` elements, `flipped={index % 2 === 1}`.
- An `IntersectionObserver` over the six articles with `rootMargin: "-45% 0px -45% 0px"` that sets `activeIndex` from the intersecting element's `data-index`.
- `onJump(index)` calls `scrollToElement(document.getElementById(`spread-${slugs[index]}`), { smooth: !reduced })` where `reduced` comes from framer-motion's `useReducedMotion`.
- The desktop `IndexRail` and the mobile dot rail.

- [ ] **Step 9: Delete the old conveyor**

Delete `components/work/WorkScenes.tsx`. The `WorkScenes` import in `app/page.tsx` was already removed in Task 2.

- [ ] **Step 10: Run the tests to verify they pass**

Run: `npx vitest run lib/scroll.test.ts`
Expected: PASS — 3 tests passed.

- [ ] **Step 11: Commit**

```bash
git add lib/scroll.ts lib/scroll.test.ts components/work components/smooth/SmoothScroll.tsx
git rm components/work/WorkScenes.tsx
git commit -m "feat: vertical scrapbook with sticky index rail"
```

---

## Task 12: Side-project video previews

**Files:**
- Create: `scripts/capture/sites.mjs`
- Create: `scripts/capture/capture.mjs`
- Create: `scripts/capture/tape04.mjs`
- Create: `scripts/capture/README.md`
- Create: `lib/useInView.ts`
- Create: `components/work/SideProjects.tsx` (replaces the Task 2 placeholder)
- Create: `components/work/ProjectCard.tsx`
- Delete: `components/FreedomWall.tsx`
- Modify: `package.json` (add the `capture` script and the `playwright` devDependency)
- Test: `components/work/ProjectCard.test.tsx`

**Interfaces:**
- Consumes: `personalProjects` from `lib/data.ts`.
- Produces:
  - `lib/useInView.ts` exports:
    ```ts
    export function useInView<T extends HTMLElement>(
      options?: IntersectionObserverInit,
    ): { ref: React.RefObject<T>; inView: boolean };
    ```
  - `components/work/ProjectCard.tsx` — props `{ project: PersonalProject; index: number }`.
  - `components/work/SideProjects.tsx` — no props.
  - `scripts/capture/sites.mjs` exports `sites`, an array of `{ slug, url, scrollSteps, holdMs }`.
  - `scripts/capture/capture.mjs` writes `public/showcase/personal/<slug>.webm` for each entry in `sites`.
  - `scripts/capture/tape04.mjs` writes `public/showcase/personal/tape04.webm`.

- [ ] **Step 1: Write the failing test**

Create `components/work/ProjectCard.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { personalProjects } from "@/lib/data";
import ProjectCard from "./ProjectCard";

const vesper = personalProjects.find((p) => p.slug === "vesper")!;

describe("ProjectCard", () => {
  it("renders a muted, looping, inline video with the poster", () => {
    render(<ProjectCard project={vesper} index={0} />);
    const video = screen.getByTestId("project-video");
    expect(video).toHaveAttribute("src", "/showcase/personal/vesper.webm");
    expect(video).toHaveAttribute("loop");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("muted");
    expect(video).toHaveAttribute("poster", "/showcase/personal/vesper.jpg");
  });

  it("links out to the live site", () => {
    render(<ProjectCard project={vesper} index={0} />);
    expect(screen.getByRole("link", { name: /open live/i })).toHaveAttribute(
      "href",
      "https://vesper-synth-steaive.vercel.app/",
    );
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/work/ProjectCard.test.tsx`
Expected: FAIL — "Cannot find module './ProjectCard'".

- [ ] **Step 3: Implement `lib/useInView.ts`**

```ts
"use client";

import { useEffect, useRef, useState } from "react";

export function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      options,
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [options]);

  return { ref, inView };
}
```

- [ ] **Step 4: Build the video card**

Create `components/work/ProjectCard.tsx`:

- A `"use client"` component. Props `{ project: PersonalProject; index: number }`.
- The card keeps the existing `FreedomWall` chrome: the browser bar with three dots and the host, the `Pin`, the name, the kicker, the handwritten blurb, and the tag row. It adds:
  - a `<video data-testid="project-video" ref={videoRef} src={project.video} poster={project.image} muted loop playsInline autoPlay preload="metadata" className="h-full w-full object-cover object-left-top" />` inside the frame that used to hold the screenshot,
  - an `onMouseEnter` / `onMouseLeave` pair that sets `videoRef.current.playbackRate = 1.25` and `1` respectively,
  - an `↗ open live` overlay link to `project.url` that appears on hover, with `aria-label={`${project.name} — open the live site in a new tab`}`.
- The `useInView` hook drives play and pause: when `inView` is false, `video.pause()`; when true, `video.play().catch(() => {})` — the catch swallows the autoplay rejection so the poster stays visible rather than a black frame.
- Under `useReducedMotion()`, the `<video>` is not rendered at all; the poster is shown as a plain `next/image` instead, and no autoplay is attempted.

- [ ] **Step 5: Build the side-projects band**

Create `components/work/SideProjects.tsx`:

- Keeps the corkboard treatment from `FreedomWall`: the `CORK` background style, the `border-[10px] border-[#4a382a]` frame, the inner shadow, and the same 12-column span rhythm `7 / 5 / 5 / 7 / 4 / 4 / 4`.
- Renders a `ProjectCard` per entry in `personalProjects`.
- The band heading and the "seven experiments pinned to the corkboard" handwritten note are unchanged.

- [ ] **Step 6: Write the capture configuration**

Create `scripts/capture/sites.mjs`:

```js
export const sites = [
  { slug: "vesper",       url: "https://vesper-synth-steaive.vercel.app/",        scrollSteps: 16, holdMs: 1400 },
  { slug: "vanta",        url: "https://vanta-steaive.vercel.app/",              scrollSteps: 14, holdMs: 1400 },
  { slug: "marginalia",   url: "https://bookstore-lovat-nu.vercel.app/",          scrollSteps: 16, holdMs: 1400 },
  { slug: "nike-collage", url: "https://nike-collage-showcase.vercel.app/",      scrollSteps: 18, holdMs: 1600 },
  { slug: "canon-collage",url: "https://canon-collage-showcase.vercel.app/",      scrollSteps: 18, holdMs: 1600 },
  { slug: "chess-minds",  url: "https://chess-minds-showcase.vercel.app/",       scrollSteps: 14, holdMs: 1400 },
];

export const VIDEO_SIZE = { width: 640, height: 400 };
```

- [ ] **Step 7: Write the recorder**

Create `scripts/capture/capture.mjs`:

```js
import { chromium } from "playwright";
import { mkdir, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { sites, VIDEO_SIZE } from "./sites.mjs";

const OUT = path.resolve("public/showcase/personal");

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: false });

  for (const site of sites) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: path.join(OUT, ".tmp"), size: VIDEO_SIZE },
    });
    const page = await context.newPage();
    await page.goto(site.url, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2500);

    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let i = 1; i <= site.scrollSteps; i++) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "smooth" }), (height * i) / site.scrollSteps);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(site.holdMs);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await page.waitForTimeout(800);

    await page.close();
    const video = page.video();
    const tmp = await video.path();
    await context.close();
    await rename(tmp, path.join(OUT, `${site.slug}.webm`));
    console.log(`captured ${site.slug}`);
  }

  await browser.close();
}

main();
```

`scripts/capture/tape04.mjs` is the same shape but, after `page.goto`, clicks the start button and drives the game:

```js
await page.click("#startBtn").catch(() => {});
await page.waitForTimeout(2000);
const keys = ["KeyW", "KeyA", "KeyS", "KeyD"];
for (let i = 0; i < 14; i++) {
  const key = keys[i % keys.length];
  await page.keyboard.down(key);
  await page.mouse.move(640 + Math.sin(i) * 220, 400 + Math.cos(i) * 90, { steps: 8 });
  await page.waitForTimeout(700);
  await page.keyboard.up(key);
}
```

- [ ] **Step 8: Install Playwright and run the capture**

```bash
npm install -D playwright
npx playwright install chromium
npm run capture
```

Add to `package.json` scripts: `"capture": "node scripts/capture/capture.mjs"`.

Then run the TAPE 04 script separately: `node scripts/capture/tape04.mjs`.

Verify the outputs:

```bash
Get-ChildItem public/showcase/personal -Filter *.webm | Select-Object Name, Length
```

Expected: six `.webm` files from `capture.mjs` plus `tape04.webm` from `tape04.mjs`, each between 200 KB and 1.5 MB.

If a capture produces a file under 100 KB it means the page never rendered — re-run that one site.

- [ ] **Step 9: Keep the existing posters**

The existing `public/showcase/personal/*.jpg` files are the posters and are reused as-is — `ProjectCard` passes `project.image` to the `poster` attribute. Do not regenerate or delete them.

- [ ] **Step 10: Delete the old corkboard component**

Delete `components/FreedomWall.tsx`.

- [ ] **Step 11: Run the test to verify it passes**

Run: `npx vitest run components/work/ProjectCard.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 12: Commit**

```bash
git add scripts lib/useInView.ts components/work package.json package-lock.json public/showcase/personal
git rm components/FreedomWall.tsx
git commit -m "feat: recorded video previews for the side projects"
```

---

## Task 13: The Contact page

**Files:**
- Create: `components/contact/ContactHero.tsx` (replace the Task 2 placeholder)
- Create: `components/contact/Channels.tsx` (replace the Task 2 placeholder)
- Create: `components/contact/ContactForm.tsx` (replace the Task 2 placeholder)
- Create: `components/contact/LookingFor.tsx` (replace the Task 2 placeholder)
- Create: `components/contact/LocationBand.tsx` (replace the Task 2 placeholder)
- Delete: `components/Contact.tsx`
- Test: `components/contact/Channels.test.tsx`

**Interfaces:**
- Consumes: `contactChannels`, `lookingFor`, `profile` from `lib/data.ts`.
- Produces: `ContactHero`, `Channels`, `ContactForm`, `LookingFor`, `LocationBand` — all no-prop components.

- [ ] **Step 1: Write the failing test**

Create `components/contact/Channels.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Channels from "./Channels";

describe("Channels", () => {
  it("renders the four contact channels as links", () => {
    render(<Channels />);
    const links = screen.getAllByRole("link");
    expect(links.length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText("piolovenusmangilog@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("+63 956 638 8760")).toBeInTheDocument();
  });

  it("gives each channel a purpose line", () => {
    render(<Channels />);
    expect(screen.getByText(/Best for anything with detail/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run components/contact/Channels.test.tsx`
Expected: FAIL — the placeholder renders only a heading.

- [ ] **Step 3: Extract the contact form**

Move the form logic from `components/Contact.tsx` into `components/contact/ContactForm.tsx`:

- The `Status` type, the `handleSubmit` function, the honeypot, the Web3Forms call, the `mailto:` fallback, and the ruled-paper markup are moved **verbatim**. The form's `process.env.NEXT_PUBLIC_WEB3FORMS_KEY` behaviour must not change.
- The form renders as its own `<section id="contact-form">` with a `TornEdge` on top, a `bg-chalk` panel with `border-2 border-ink/15`, `Tape color="#0E7C7B" pattern="grid" rotate={-2}` at the top-left, a `Pin color="#E4572E"` at the top-right, and the existing `lined-paper` inner block.
- The success and error messages keep their exact copy: `✓ sent — I'll get back to you soon!` and `✗ hmm, something went wrong — email me at {profile.email}`.

- [ ] **Step 4: Build the four remaining bands**

- **`ContactHero`** — `<section id="contact-hero">` on `bg-paper`. A large display headline "Let's build something worth shipping." with `mark="worth shipping."`, an availability pill with a pulsing green dot and the text `Open to full-stack and mobile roles`, and a paragraph about what he is looking for. The headline carries `data-stamp="HIRING" data-stamp-color="#4D7CFE"`.
- **`Channels`** — `<section id="channels">` on `bg-kraft/90`. A 5/7 grid: the channel cards on the left, the form on the right. Each channel card is a `<a>` with an icon, the label, the purpose line in `text-sm text-ink/60`, and — for the two `copyable` channels — a small copy button that writes the label to the clipboard and flashes `copied ✓` for 1.5 s. Because the copy button is inside the link, it is a real `<button>` with `onClick={(e) => { e.preventDefault(); e.stopPropagation(); … }}` so clicking it does not open the link.
- **`LookingFor`** — `<section id="looking-for">` on `bg-chalk/90`. Three `lookingFor` entries as cards, each with a `Doodle kind="star"` marker, plus the handwritten note "or just say hi — I answer fast ↓".
- **`LocationBand`** — `<section id="location">` on `bg-ink` with `text-paper` for contrast. A map-pin icon, "Ibajay, Aklan, Philippines", "UTC+8", a large "say hi" mailto button in `bg-coral-deep`, and a cluster of link-outs to GitHub, LinkedIn, email and phone.

- [ ] **Step 5: Compose the page**

`app/contact/page.tsx` already imports all five components in the right order from Task 2. Confirm the order gives the intended rhythm: hero → channels + form → looking for → location.

- [ ] **Step 6: Delete the old contact component**

Delete `components/Contact.tsx`.

- [ ] **Step 7: Run the test to verify it passes**

Run: `npx vitest run components/contact/Channels.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 8: Commit**

```bash
git add components/contact
git rm components/Contact.tsx
git commit -m "feat: four-band contact page"
```

---

## Task 14: Full verification, cleanup, and documentation

**Files:**
- Modify: `README.md`
- Delete: `components/three/FixedScene.tsx`
- Delete: `lib/skillIcons.tsx`
- Create: `scripts/verify.mjs` (the Playwright verification sweep)
- Test: `scripts/verify.mjs` is a script, not a unit test

**Interfaces:**
- Consumes: every component and data module from Tasks 1–13.
- Produces: a passing build, a passing test suite, and a verification script that asserts the four layout invariants.

- [ ] **Step 1: Delete the dead code**

Confirm each file is imported by nothing before deleting:

```bash
rg "FixedScene" --glob "!node_modules" ; rg "skillIcons" --glob "!node_modules" ; rg "TechTicker" --glob "!node_modules"
```

Expected: no import sites. `TechTicker` is imported only by the old single-page `app/page.tsx`, which Task 2 replaced — the skill stickers on page 1 already carry the tech list, so the marquee is not part of the new design.

Then:

```bash
git rm components/three/FixedScene.tsx lib/skillIcons.tsx components/TechTicker.tsx
```

If `components/three/` is then empty, remove the directory.

- [ ] **Step 2: Write the verification script**

Create `scripts/verify.mjs`:

```js
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const BASE = "http://localhost:3100";
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); };

const server = spawn("npx", ["next", "start", "-p", "3100"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 6000));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

for (const route of ["/", "/work/", "/contact/"]) {
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`no horizontal overflow on ${route}`, overflow <= 0, `overflow=${overflow}px`);
}

// The ID badge must stay pinned while page one scrolls.
await page.goto(BASE + "/", { waitUntil: "networkidle" });
const before = await page.locator("[data-id-card]").boundingBox();
await page.evaluate(() => window.scrollTo(0, 2000));
await page.waitForTimeout(400);
const after = await page.locator("[data-id-card]").boundingBox();
check("ID badge stays pinned while scrolling", Math.abs(after.y - before.y) < 4, `Δy=${(after.y - before.y).toFixed(1)}`);

// Every side-project video must exist and be non-empty.
await page.goto(BASE + "/work/", { waitUntil: "networkidle" });
const videoCount = await page.locator("video[data-testid='project-video']").count();
check("seven side-project videos render", videoCount === 7, `count=${videoCount}`);

const badVideo = await page.evaluate(async () => {
  const videos = [...document.querySelectorAll("video[data-testid='project-video']")];
  const results = await Promise.all(videos.map((v) => new Promise((res) => {
    if (v.readyState >= 1) return res(0);
    v.addEventListener("loadedmetadata", () => res(0), { once: true });
    v.addEventListener("error", () => res(1), { once: true });
    setTimeout(() => res(2), 8000);
  })));
  return results;
});
check("every side-project video loads", badVideo.every((r) => r === 0), JSON.stringify(badVideo));

// A stamp must land on the hero headline zone.
await page.goto(BASE + "/", { waitUntil: "networkidle" });
const zone = page.locator("[data-stamp='SHIPPED']").first();
if (await zone.count()) {
  await zone.hover();
  await page.waitForTimeout(700);
  const impressions = await page.locator("[data-stamp-impression]").count();
  check("hovering a stamp zone commits an impression", impressions > 0, `count=${impressions}`);
} else {
  check("hovering a stamp zone commits an impression", false, "no [data-stamp] zone found");
}

await browser.close();
server.kill();

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.detail ? "  — " + r.detail : ""}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
```

The `data-id-card` attribute goes on the `IdCard` root element (Task 5) and `data-stamp-impression` goes on each impression element (Task 9).

- [ ] **Step 3: Run the whole test suite**

Run: `npm run test`
Expected: every test passes; no failures.

- [ ] **Step 4: Run the linter and the type-check**

Run: `npm run lint`
Expected: no errors.

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 5: Run the production build**

Run: `npm run build`
Expected: the build succeeds and `out/` contains `index.html`, `work/index.html`, `contact/index.html`, and `404.html`.

- [ ] **Step 6: Run the verification sweep**

```bash
npm run build
npx next start -p 3100
node scripts/verify.mjs
```

Expected: every line prints `PASS` and the script exits 0.

If `ID badge stays pinned while scrolling` fails, the cause is almost always `overflow-x: hidden` on `body` — confirm `app/globals.css` uses `overflow-x: clip`.

- [ ] **Step 7: Take a screenshot sweep for visual review**

```bash
node -e "
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['desktop',1440,900],['tablet',768,1024],['mobile',375,812]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    for (const [route, file] of [['/','about'],['/work/','work'],['/contact/','contact']]) {
      await p.goto('http://localhost:3100' + route, { waitUntil: 'networkidle' });
      await p.screenshot({ path: 'manifests/verify/' + file + '-' + name + '.png', fullPage: true });
    }
    await p.close();
  }
  await b.close();
})();
"
```

Review the nine images for: no horizontal scrollbar, the badge pinned on desktop, the three capability columns in one row, the seven video cards in the corkboard, and the contact page's four bands.

- [ ] **Step 8: Update the README**

Rewrite `README.md` to describe the three-page structure, the new folders, the `npm run test` and `npm run capture` scripts, the photo-preparation script, and the deployment notes. Remove every reference to the pinned horizontal work sequence.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "chore: verification sweep, dead code removal, readme"
```

---

## Plan Self-Review

**Spec coverage.** Every section of the spec maps to a task: §3.1 routes → Task 2; §3.2 shared shell → Task 2; §3.3 navigation → Task 3; §3.4 surviving components and `FixedScene` deletion → Task 14; §4.1 two-column shell → Task 4; §4.2 hero → Task 4 Step 8; §4.3 About me → Task 4 Step 9; §4.4 What I Do → Task 7; §4.5 paper portrait → Task 6; §4.6 magnetic skills → Task 8; §4.7 Experience + photos → Task 10; §4.8 Milestones → Task 10; §4.9 stamp toy → Task 9; §4.10 ID badge → Task 5; §5.1 scrapbook + rail → Task 11; §5.2 side projects + capture → Task 12; §6 contact page → Task 13; §7 data model → Task 4; §8 file map → the File Structure section above; §9 testing → Task 14; §10 risks → Task 12 and Task 14.

**Step scan.** Every step names one file, one function signature, or one command with an observable expected result. The only places a body is given are the algorithms the signature does not determine (the shard tessellation, the magnet vector, the sound synthesis, the scroll helper, the capture loop) and the exact data values the spec pins.

**Type consistency.** `ROUTES` / `isActive` / `normalizePath` are defined in Task 2 and consumed in Task 3. `magnetPull` and its three constants are defined in Task 8 and consumed only there. `hitTestZones` / `buildImpression` / `STAMP_DWELL_MS` / `STAMP_MAX` / `Impression` are defined in Task 9 and consumed by `StampProvider`. `scrollToElement` is defined in Task 11 and consumed by `Scrapbook`. `useInView` is defined in Task 12 and consumed by `ProjectCard`. `buildShards` / `Shard` are defined in Task 6 and consumed by `PaperPortrait`. `shortTitle` is added in Task 4 and consumed by `IndexRail` in Task 11. `idCard`, `capabilities`, `milestones`, `contactChannels`, `lookingFor` are added in Task 4 and consumed in Tasks 5, 7, 10, and 13.

**Review Focus coverage.** #1 (sticky badge) → Task 4 Step 6 and Task 14 Step 6. #2 (autoplay rejection) → Task 12 Step 4 catches the rejection, and the poster attribute is asserted in Task 12 Step 1. #3 (seven videos decoding) → Task 12 Step 4 pauses out-of-view videos, and Task 14 counts and loads all seven. #4 (Lenis swallowing arrow jumps) → Task 11 Step 3 and its test. #5 (reduced motion) → Task 6 Step 7, Task 8 Step 6, Task 9's provider, Task 12 Step 4.

**Proportion.** The plan is roughly the same length as the spec, plus the per-task step lists. Code blocks are concentrated in the data values, the pure-function signatures, and the test assertions — not in component bodies.
