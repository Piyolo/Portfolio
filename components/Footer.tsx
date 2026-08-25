import { Github, Linkedin, Mail, ArrowUp } from "lucide-react";
import { profile } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="border-t border-line px-6 py-10 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
        <p className="text-xs text-smoke">
          © {new Date().getFullYear()} Piolo V. Mangilog — designed &amp; built with Next.js and Tailwind
        </p>
        <div className="flex items-center gap-6 text-smoke">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="transition-colors hover:text-gold">
            <Github size={16} />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="transition-colors hover:text-gold">
            <Linkedin size={16} />
          </a>
          <a href={`mailto:${profile.email}`} aria-label="Email" className="transition-colors hover:text-gold">
            <Mail size={16} />
          </a>
          <a href="#top" aria-label="Back to top" className="transition-colors hover:text-pink">
            <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
