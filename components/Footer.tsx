import Link from "next/link";
import { Github, Linkedin, Mail, ArrowUp } from "lucide-react";
import { profile } from "@/lib/data";
import { TornEdge, Doodle } from "./collage/CollageKit";
import { ROUTES } from "@/lib/routes";

const sections = [
  { href: ROUTES.about, label: "About me" },
  { href: ROUTES.work, label: "Works" },
  { href: ROUTES.contact, label: "Contact" },
];

export default function Footer() {
  return (
    <footer className="relative bg-ink px-6 pb-10 pt-20 text-paper lg:px-10">
      <TornEdge fill="rgb(var(--c-ink))" className="-top-6 h-6 w-full" />
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-hand text-4xl leading-tight text-chalk">
              Let&apos;s make something worth keeping.
            </p>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em] text-paper/60">
              cut · pasted · shipped
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-paper/25 text-paper/70 transition-all hover:-translate-y-1 hover:border-mustard hover:bg-mustard hover:text-marker"
            >
              <Github size={16} aria-hidden="true" />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-paper/25 text-paper/70 transition-all hover:-translate-y-1 hover:border-mustard hover:bg-mustard hover:text-marker"
            >
              <Linkedin size={16} aria-hidden="true" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-paper/25 text-paper/70 transition-all hover:-translate-y-1 hover:border-mustard hover:bg-mustard hover:text-marker"
            >
              <Mail size={16} aria-hidden="true" />
            </a>
            <Link
              href={ROUTES.about}
              aria-label="Back to top"
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-paper/25 text-paper/70 transition-all hover:-translate-y-1 hover:border-coral hover:bg-coral hover:text-chalk"
            >
              <ArrowUp size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <nav aria-label="Sections" className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-paper/10 pt-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-paper/40">
            sections
          </span>
          {sections.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/70 transition-colors hover:text-mustard"
            >
              {s.label}
            </Link>
          ))}
        </nav>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs text-paper/60">
            © {new Date().getFullYear()} Piolo V. Mangilog — designed &amp; built with Next.js and Tailwind
          </p>
          <div className="flex items-center gap-2 text-paper/55">
            <Doodle kind="star" filled className="h-3 w-3 text-mustard/60" />
            <span className="font-mono text-[10px] uppercase tracking-[0.25em]">ibajay, aklan · ph</span>
            <Doodle kind="heart" filled className="h-3 w-3 text-coral/60" />
          </div>
        </div>
      </div>
    </footer>
  );
}
