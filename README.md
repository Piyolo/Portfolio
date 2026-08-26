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

The site is a **fully static export** — `npm run build` emits plain files to
`out/`, no Node server required.

### Render (current hosting)

Render → your static site → Settings:

- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `out`

Static sites on Render don't spin down. Optionally add
`NEXT_PUBLIC_WEB3FORMS_KEY` under Environment Variables.

### GitHub Pages (automatic)

`.github/workflows/deploy.yml` builds and deploys on every push to `bigger`
or `main`. One-time setup: repo **Settings → Pages → Source: GitHub
Actions**. The workflow sets `NEXT_BASE_PATH=/Portfolio` for the project-site
sub-path automatically.

### Anywhere else

The `out/` folder is plain HTML/JS/CSS — drop it on Netlify, Vercel, S3,
Cloudflare Pages, or any web server.

## Debug helper

Append `?seg=N` (0–5) to the URL to jump straight to a project in the pinned
work sequence — handy when tweaking a specific showcase scene.
