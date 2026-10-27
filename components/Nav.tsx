"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Doodle } from "./collage/CollageKit";
import ThemeSwitch from "./theme/ThemeSwitch";
import { ROUTES, isActive, type RouteKey } from "@/lib/routes";

const links: { key: RouteKey; href: string; label: string }[] = [
  { key: "whatido", href: ROUTES.whatido, label: "What I Do" },
  { key: "about", href: ROUTES.about, label: "About me" },
  { key: "work", href: ROUTES.work, label: "Works" },
  { key: "contact", href: ROUTES.contact, label: "Contact" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const activeKey = links.find((l) => isActive(pathname, l.key))?.key ?? null;
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-paper/90 shadow-[0_1px_0_rgb(var(--c-ink)/0.12)] backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5 lg:px-10">
        <Link href={ROUTES.whatido} className="flex items-center gap-2">
          <span className="font-display text-lg tracking-tight text-ink">
            piolo<span className="text-coral">.</span>mangilog
          </span>
          <Doodle
            kind="sparkle"
            filled
            className="anim-spin-slow h-3.5 w-3.5 text-mustard"
          />
        </Link>

        <ul className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <li key={l.key}>
              <Link
                href={l.href}
                aria-current={activeKey === l.key ? "page" : undefined}
                className={`nav-link font-mono text-[12px] uppercase tracking-[0.2em] transition-colors md:py-3 lg:py-0 ${
                  activeKey === l.key
                    ? "text-coral-ink"
                    : "text-ink/70 hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {/* theme switch — far right of the bar, on every page */}
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center border border-line bg-chalk text-ink shadow-card-light md:hidden"
          >
            {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* scroll progress — a strip of gradient washi */}
      <motion.div
        style={{ scaleX: progress }}
        className="absolute bottom-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-coral via-mustard to-teal"
      />

      {open && (
        <div className="fixed inset-x-0 top-full border-b border-line bg-paper/95 backdrop-blur-md md:hidden">
          <ul className="flex flex-col px-6 pb-6 pt-2">
            {links.map((l, i) => (
              <motion.li
                key={l.key}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={activeKey === l.key ? "page" : undefined}
                  className="nav-link block border-b border-line py-4 font-mono text-sm uppercase tracking-widest text-ink/70"
                >
                  {l.label}
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </motion.header>
  );
}
