# Piolo V. Mangilog — Portfolio

Built with Next.js, Tailwind CSS, and Framer Motion.

## Design

Terminal / CLI-console aesthetic: near-black background, phosphor green as the
primary accent, everything set in JetBrains Mono. The hero types itself out
like a boot sequence (`whoami` → your name, etc.), and every panel — About,
Skills, Projects, Experience, Contact — is framed like an open terminal
window with a title bar and traffic-light dots, echoing the systems/CLI side
of your engineering background.

## Getting started

```bash
npm install
npm run dev
```

Visit http://localhost:3000. The first build needs internet access to fetch Google Fonts
(Archivo, JetBrains Mono, Inter) — this happens automatically via `next/font/google`.

## Editing content

All resume-derived content (bio, skills, experience, projects, education) lives in one file:

```
lib/data.ts
```

Edit that file to update anything on the site — no need to touch components.

## Skills logos

Skill logos come from `lib/skillIcons.tsx`, mapping each skill name (must match
`lib/data.ts` exactly) to an icon component from `react-icons` (mostly Simple
Icons/`si`, some Devicons/`di`) or a `lucide-react` icon as a fallback for
things with no real logo (C#, VS Code, Visual Basic, and a few concepts like
"REST API design"). Add a new skill in two places:

1. Add the name to the right category array in `lib/data.ts`.
2. Add a matching entry in `skillIcons` in `lib/skillIcons.tsx` — check
   [react-icons.github.io/react-icons](https://react-icons.github.io/react-icons)
   (search the `Si` or `Di` sets) for the right import.

If you skip step 2, it just falls back to a generic code icon — nothing breaks.

## Downloadable files (e.g. the BlindSpot APK)

For small files, `public/downloads/` works — anything dropped there is served
directly from your domain (e.g. `public/downloads/onepager.pdf` →
`/downloads/onepager.pdf`).

**For BlindSpot specifically, don't use that folder** — the APK is ~600MB,
and Vercel's free tier caps a deployment around 100MB total, so bundling it
would break every deploy. Use **GitHub Releases** instead — it's free, has
no practical size limit for this, and gives you a stable public URL:

1. On your BlindSpot GitHub repo, go to **Releases → Draft a new release**.
2. Tag it (e.g. `v1.0`), give it a title, and drag the `.apk` file into the
   asset upload area.
3. Publish the release. GitHub gives you a direct download link like:
   ```
   https://github.com/YOUR_USERNAME/blindspot/releases/download/v1.0/blindspot.apk
   ```
4. Paste that URL into `demo.url` for the BlindSpot entry in `lib/data.ts`.

If the repo needs to stay private, Google Drive works as a fallback — just
know Drive shows a "can't scan for viruses" warning page for files this
large before the download starts, which is a slightly rougher first
impression than a direct GitHub link.

## Contact form

`app/api/contact/route.ts` sends real email via [Resend](https://resend.com) (free
tier: 3,000 emails/month, no domain verification needed since it uses their
shared `onboarding@resend.dev` sender).

1. Create a free Resend account and grab an API key.
2. Copy `.env.local.example` to `.env.local` and paste your key into
   `RESEND_API_KEY`.
3. Without a key set, submissions just get logged server-side instead of
   emailed — useful for local dev, but set the real key before you deploy.

There's also a hidden honeypot field (`company`) in the form — invisible to
real visitors, but bots that auto-fill every input trip it and get silently
ignored instead of spamming your inbox.

## Deploying to Render

1. Push this repo to GitHub.
2. On [render.com](https://render.com) → **New +** → **Web Service** → connect
   the repo.
3. Settings:
   - **Environment:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
4. Under **Environment Variables**, add `RESEND_API_KEY` (and
   `CONTACT_RECIPIENT_EMAIL` if you want messages going somewhere other than
   your resume email).
5. Deploy. You'll get a free subdomain like
   `https://piolo-portfolio.onrender.com`.

**Custom domain / subdomain:** same process you used for the voting site —
Render → your service → **Settings** → **Custom Domains** → add your
domain, then create the matching CNAME record with your DNS provider. Render
verifies it and issues a free TLS certificate automatically.

**One thing to know about Render's free tier:** free Web Services spin down
after ~15 minutes of no traffic, so the first visit after a quiet period can
take 30–50 seconds to wake back up before the page loads. Fine for a low-traffic
portfolio, but if you're sending this link directly to a recruiter and want it
to load instantly, Render's paid Starter tier (~$7/mo) keeps it always-on —
or you could host the portfolio on Vercel's free tier instead (no sleep,
zero-config for Next.js) and keep Render just for the voting site.

## Deploying to Vercel (alternative)

Push this to a GitHub repo, then import it on [vercel.com](https://vercel.com) —
zero config needed for Next.js. Add the same environment variables under your
Vercel project's Environment Variables settings.
