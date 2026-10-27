"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight, Download, FileText, X } from "lucide-react";

export const RESUME_FILE = "/Piolo-Mangilog-Resume.pdf";
const PANEL_ID = "resume-panel";

/**
 * A fixed pull-tab on the left edge, present on every page. The half-circle
 * peeks out like an index tab; clicking unfolds a paper card with the
 * résumé download.
 */
export default function ResumeTab() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 40);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="fixed left-0 top-1/2 z-40 -translate-y-1/2 print:hidden"
    >
      <div className="flex items-center">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={PANEL_ID}
          aria-haspopup="dialog"
          aria-label={open ? "Close résumé download" : "Download résumé"}
          className="relative z-10 flex h-20 w-6 shrink-0 items-center justify-center rounded-r-full border-2 border-l-0 border-marker bg-mustard text-marker shadow-sticker transition-colors duration-200 hover:bg-coral focus-visible:bg-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink lg:h-24 lg:w-9"
        >
          <ChevronRight
            size={16}
            strokeWidth={3}
            aria-hidden="true"
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              id={PANEL_ID}
              ref={panelRef}
              role="dialog"
              aria-label="Résumé download"
              tabIndex={-1}
              initial={reduced ? false : { x: -18, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { x: -18, opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.22, ease: "easeOut" }}
              className="relative z-0 -ml-2 w-[min(19rem,calc(100vw-3.25rem))] origin-left outline-none"
            >
              <div className="border-2 border-ink bg-chalk p-5 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <p className="pt-1 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-ink/55">
                    Résumé
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      buttonRef.current?.focus();
                    }}
                    aria-label="Close résumé panel"
                    className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center border border-ink/20 text-ink/60 transition-colors hover:bg-ink hover:text-chalk focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-2 font-display text-xl leading-tight text-ink">
                  The whole story, on paper.
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  A printable copy of the work, the stack, and the journey so
                  far — yours to keep.
                </p>

                <a
                  href={RESUME_FILE}
                  download="Piolo-Mangilog-Resume.pdf"
                  className="group mt-4 flex w-full items-center justify-between gap-2 border-2 border-ink bg-coral px-4 py-3 font-mono text-xs font-bold uppercase tracking-wide text-marker shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-mustard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-chalk"
                >
                  Download résumé
                  <Download
                    size={15}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-y-0.5"
                  />
                </a>

                <p className="mt-3 flex items-center gap-2 font-hand text-lg leading-none text-ink/55">
                  <FileText size={14} aria-hidden="true" />
                  PDF — opens anywhere
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
