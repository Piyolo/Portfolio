import { Github, Linkedin, Mail, ArrowUp } from "lucide-react";
import { profile } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="relative border-t border-line px-6 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="font-mono text-xs text-muted">
          © {new Date().getFullYear()} Piolo V. Mangilog — built with Next.js,
          Tailwind &amp; Three.js
        </p>
        <div className="flex items-center gap-5 text-muted">
          <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-cyan transition-colors">
            <Github size={16} />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-cyan transition-colors">
            <Linkedin size={16} />
          </a>
          <a href={`mailto:${profile.email}`} aria-label="Email" className="hover:text-cyan transition-colors">
            <Mail size={16} />
          </a>
          <a href="#top" aria-label="Back to top" className="hover:text-cyan transition-colors">
            <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
