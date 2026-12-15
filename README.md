# Piolo V. Mangilog — Portfolio

A 3D cinematic scroll experience built with Next.js, Tailwind CSS,
Framer Motion, Three.js (React Three Fiber), and Lenis smooth scrolling.

Scrolling drives everything: a GPU particle terrain you fly over, a pinned
horizontal conveyor that slides through all six projects, per-project accent
colors that re-tint the whole 3D scene, and pointer-reactive camera sway.

## Getting started

```bash
npm install
npm run dev
```

Visit http://localhost:3000. The first build needs internet access to fetch
Google Fonts (via `next/font/google`).

## Editing content

All resume-derived content (bio, skills, experience, projects, education)
lives in one file:

```
lib/data.ts
```

Edit that file to update anything on the site — no need to touch components.

The pinned work sequence is configured in `lib/work.ts` (project order,
accent colors, segment height). Each project's showcase visual lives in
`components/work/ProjectVisual.tsx`; the device mockups (IbajayEats app
screens, iSkolar portal, FRS DTR dashboard) are hand-built in
`components/showcase/mocks.tsx`.

## Skills logos

Skill logos come from `lib/skillIcons.tsx`, mapping each skill name (must
match `lib/data.ts` exactly) to an icon from `react-icons` or a
`lucide-react` fallback. Add a new skill in two places:

1. Add the name to the right category array in `lib/data.ts`.
2. Add a matching entry in `skillIcons` in `lib/skillIcons.tsx` — browse
   [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons)
   for the right import.

If you skip step 2, it just falls back to a generic code icon — nothing breaks.

## Contact form

The form works on fully static hosting:

- **With a key** — create a free account at [web3forms.com](https://web3forms.com),
  then set `NEXT_PUBLIC_WEB3FORMS_KEY` (locally in `.env.local`, or in your
  host's environment variables). Submissions are delivered straight to your
  inbox. Web3Forms needs your email verified once via their first submission.
- **Without a key** — submitting opens the visitor's email client with a
  prefilled draft addressed to you. Zero config, works everywhere.

A hidden honeypot field (`company`) silently discards bot submissions.

## Building & deploying

Every page prerenders statically, but the Freedom Wall needs a Node server
for `/api/wall`, so the site deploys to a Next.js host (Vercel) rather than
a static file bucket.

### Vercel (current hosting)

Vercel auto-detects the framework — no `vercel.json` or build overrides
needed. Set these environment variables (Production and Preview):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string (pooled) for the wall |
| `WALL_IP_PEPPER` | Secret salt for hashing visitor IPs in the rate limiter |
| `WALL_ADMIN_SECRET` | Key that unlocks card deletion in the wall admin UI |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Optional — direct contact-form delivery |

Rotate the wall secrets and the database password before making the repo
public. `wall_cards` is created lazily on the first `/api/wall` request, so
no manual migration is needed.

### Local production check

```bash
npm run build
npm start
```

Do not set `NEXT_BASE_PATH` for root-domain hosting; it exists only for
sub-path hosting such as a GitHub Pages project site.

## Debug helper

Append `?seg=N` (0–6) to the URL to jump straight to a project in the pinned
work sequence — handy when tweaking a specific showcase scene.
