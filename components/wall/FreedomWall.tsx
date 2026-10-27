"use client";

/* =====================================================================
   Freedom Wall — the section shell. Owns the card list, fetches the
   wall on mount, wires the desk's posts, the board's moves and admin
   deletes to /api/wall, and reads the optional `?wall_admin=` key
   (stored in sessionStorage, then stripped from the URL).

   Placement: Contact page, after ContactForm, before LookingFor.
   ===================================================================== */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Inbox } from "lucide-react";
import type { WallCard } from "@/lib/wall/card";
import Eyebrow from "../Eyebrow";
import Reveal from "../Reveal";
import WallDesk from "./WallDesk";
import WallBoard from "./WallBoard";

type Load = "loading" | "ready" | "error";

const ADMIN_KEY = "wallAdmin";

export default function FreedomWall() {
  const [cards, setCards] = useState<WallCard[]>([]);
  const [load, setLoad] = useState<Load>("loading");
  const [admin, setAdmin] = useState(false);
  const [boardNote, setBoardNote] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const adminChecked = useRef(false);
  /** the admin secret, kept client-side only (sessionStorage-backed) */
  const adminSecret = useRef("");

  /* ---- initial fetch ---- */

  const fetchWall = useCallback(async () => {
    try {
      const res = await fetch("/api/wall");
      if (!res.ok) throw new Error(`${res.status}`);
      const data = (await res.json()) as { cards?: WallCard[] };
      setCards(Array.isArray(data.cards) ? data.cards : []);
      setLoad("ready");
    } catch {
      setLoad("error");
    }
  }, []);

  useEffect(() => {
    void fetchWall();
  }, [fetchWall]);

  /* ---- admin key from ?wall_admin= (or this session) ---- */

  useEffect(() => {
    if (adminChecked.current) return;
    adminChecked.current = true;

    const given = searchParams?.get("wall_admin");
    if (given) {
      // The secret gates only the UI toggle here; the server compares it
      // against WALL_ADMIN_SECRET on every DELETE, so a wrong key simply
      // yields 401s. Keep it for this tab, then clean the URL.
      adminSecret.current = given;
      setAdmin(true);
      try {
        sessionStorage.setItem(ADMIN_KEY, given);
      } catch {
        /* storage blocked — admin lasts until reload */
      }
      router.replace(window.location.pathname + window.location.hash, { scroll: false });
      return;
    }

    try {
      const stored = sessionStorage.getItem(ADMIN_KEY);
      if (stored) {
        adminSecret.current = stored;
        setAdmin(true);
      }
    } catch {
      /* storage blocked — stay anonymous */
    }
  }, [searchParams, router]);

  /* ---- mutations ---- */

  const handlePosted = useCallback((card: WallCard) => {
    setCards((prev) => [card, ...prev]);
    setBoardNote(null);
  }, []);

  const handleMove = useCallback(
    async (id: string, x: number, y: number, z: number) => {
      // optimistic — reflect the drop immediately for everyone locally
      setCards((prev) => prev.map((c) => (c.id === id ? { ...c, x, y, z } : c)));
      try {
        const res = await fetch("/api/wall", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id, x, y, z }),
        });
        if (res.status === 429) {
          setBoardNote("slow down a moment — moves are rate-limited");
        } else if (!res.ok) {
          setBoardNote("couldn't save that position — refresh to resync");
        } else {
          setBoardNote(null);
        }
      } catch {
        setBoardNote("offline — your arrangement will resync on refresh");
      }
    },
    [],
  );

  const handleDelete = useCallback(async (id: string) => {
    const secret = adminSecret.current;
    if (!secret) return;
    setCards((prev) => prev.filter((c) => c.id !== id));
    try {
      await fetch("/api/wall", {
        method: "DELETE",
        headers: {
          "content-type": "application/json",
          "x-wall-admin": secret,
        },
        body: JSON.stringify({ id }),
      });
    } catch {
      /* already removed locally; refetch on next load */
    }
  }, []);

  /* ---- render ---- */

  return (
    <section id="freedom-wall" className="relative bg-paper px-6 py-28 lg:px-10">
      {/* torn top edge into the section */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-6 opacity-60"
        style={{
          background:
            "repeating-linear-gradient(135deg, rgb(var(--c-paper)) 0 9px, transparent 9px 18px)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl">
        <Reveal>
          <Eyebrow
            label="Freedom wall"
            title="No words. Just draw."
            mark="draw."
            accent="#C22460"
          />
          <p className="mb-4 max-w-2xl font-hand text-2xl leading-relaxed text-ink/70">
            Type is banned here. Pick a paper, grab a pen — or a crayon — and leave a
            doodle on the wall. Everyone can rearrange the notes, so move mine if you
            want.
          </p>
          <p className="mb-10 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/45">
            <Inbox size={13} aria-hidden="true" />
            {load === "ready"
              ? `${cards.length} note${cards.length === 1 ? "" : "s"} pinned`
              : "loading notes"}
            {admin && <span className="text-coral-ink">· admin mode</span>}
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <WallDesk onPosted={handlePosted} />
        </Reveal>

        <Reveal delay={0.1}>
          <WallBoard
            cards={cards}
            admin={admin}
            loading={load === "loading"}
            onMove={handleMove}
            onDelete={handleDelete}
          />
          {load === "error" && (
            <p className="mt-4 font-hand text-xl text-coral-ink">
              couldn't reach the wall — refresh to try again
            </p>
          )}
          {boardNote && (
            <p role="status" aria-live="polite" className="mt-4 font-hand text-xl text-ink/55">
              {boardNote}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
