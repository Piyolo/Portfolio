"use client";

import { motion } from "framer-motion";

const links = [
  { href: "#about", label: "about" },
  { href: "#skills", label: "skills" },
  { href: "#work", label: "work" },
  { href: "#experience", label: "experience" },
  { href: "#contact", label: "contact" },
];

export default function Nav() {
  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-line bg-bg/90 backdrop-blur-md"
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <a href="#top" className="font-mono text-sm text-mint">
          ~/piolo<span className="animate-blink">_</span>
        </a>
        <ul className="hidden md:flex items-center gap-1 font-mono text-xs text-muted">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="px-3 py-1.5 transition-colors hover:text-mint hover:bg-surface"
              >
                ./{l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#contact"
          className="font-mono text-xs border border-mint/40 text-mint px-3 py-1.5 hover:bg-mint hover:text-bg transition-colors"
        >
          ./contact
        </a>
      </nav>
    </motion.header>
  );
}
