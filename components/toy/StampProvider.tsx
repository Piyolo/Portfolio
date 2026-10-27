"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  STAMP_DWELL_MS,
  STAMP_MAX,
  buildImpression,
  hitTestZones,
  type Impression,
  type StampZone,
} from "@/lib/stamps";
import { playThunk } from "@/lib/stampSound";
import StampCursor from "./StampCursor";
import { StampImpressionLayer } from "./StampCursor";

type StampsContextValue = {
  registerZone: (zone: { text: string; color: string; el: HTMLElement }) => () => void;
  stamps: Impression[];
  clearStamps: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  /** The zone currently under the cursor. */
  activeZoneId: string | null;
};

const noopUnregister = () => () => {};

/**
 * The default context is a working no-op, so a component that carries a
 * stamp zone can still render on a page with no StampProvider (the contact
 * page, or a unit test that renders one component on its own).
 */
const StampsContext = createContext<StampsContextValue>({
  registerZone: () => noopUnregister,
  stamps: [],
  clearStamps: () => {},
  soundEnabled: false,
  toggleSound: () => {},
  activeZoneId: null,
});

export function useStamps(): StampsContextValue {
  return useContext(StampsContext);
}

export function StampProvider({ children }: { children: ReactNode }) {
  const zonesRef = useRef<StampZone[]>([]);
  const [stamps, setStamps] = useState<Impression[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const currentZoneRef = useRef<StampZone | null>(null);
  const activeIdRef = useRef<string | null>(null);

  const registerZone = useCallback(
    (zone: { text: string; color: string; el: HTMLElement }) => {
      const entry: StampZone = {
        ...zone,
        id: `${zone.text}-${zonesRef.current.length}`,
      };
      zonesRef.current.push(entry);
      return () => {
        zonesRef.current = zonesRef.current.filter((z) => z !== entry);
      };
    },
    [],
  );

  const commit = useCallback(
    (zone: StampZone) => {
      const impression = buildImpression(zone, window.scrollX, window.scrollY);
      setStamps((prev) => [...prev, impression].slice(-STAMP_MAX));
      if (soundEnabled && audioRef.current) {
        try {
          playThunk(audioRef.current);
        } catch {
          // Audio is a nicety — never let it break the toy.
        }
      }
    },
    [soundEnabled],
  );

  // Dwell to stamp, or click to stamp straight away.
  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      const zone = hitTestZones(zonesRef.current, e.clientX, e.clientY);
      const nextId = zone ? zone.id : null;
      if (nextId !== activeIdRef.current) {
        activeIdRef.current = nextId;
        setActiveZoneId(nextId);
      }
      if (zone !== currentZoneRef.current) {
        currentZoneRef.current = zone;
        clearTimer();
        if (zone) {
          timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            commit(zone);
          }, STAMP_DWELL_MS);
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      const zone = hitTestZones(zonesRef.current, e.clientX, e.clientY);
      if (zone) commit(zone);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      clearTimer();
    };
  }, [commit]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        try {
          const Ctor =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (Ctor && !audioRef.current) audioRef.current = new Ctor();
          void audioRef.current?.resume();
        } catch {
          // No audio available in this browser.
        }
      }
      return next;
    });
  }, []);

  const clearStamps = useCallback(() => setStamps([]), []);

  const value = useMemo<StampsContextValue>(
    () => ({
      registerZone,
      stamps,
      clearStamps,
      soundEnabled,
      toggleSound,
      activeZoneId,
    }),
    [registerZone, stamps, clearStamps, soundEnabled, toggleSound, activeZoneId],
  );

  return (
    <StampsContext.Provider value={value}>
      {children}
      <StampImpressionLayer stamps={stamps} />
      <StampCursor activeZoneId={activeZoneId} />
      <StampControls
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onClear={clearStamps}
        stampCount={stamps.length}
      />
    </StampsContext.Provider>
  );
}

/** Sound toggle and eraser, parked in the corner. */
function StampControls({
  soundEnabled,
  onToggleSound,
  onClear,
  stampCount,
}: {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClear: () => void;
  stampCount: number;
}) {
  return (
    <div className="fixed bottom-5 right-5 z-[95] flex items-center gap-2">
      <button
        type="button"
        onClick={onClear}
        disabled={stampCount === 0}
        aria-label="Clear stamps"
        className="flex h-10 w-10 items-center justify-center border-2 border-ink/20 bg-chalk text-ink/70 shadow-card-light transition-all hover:-translate-y-0.5 hover:border-coral hover:text-coral disabled:opacity-40 disabled:hover:translate-y-0"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <button
        type="button"
        onClick={onToggleSound}
        aria-label="Toggle stamp sound"
        aria-pressed={soundEnabled}
        className="flex h-10 w-10 items-center justify-center border-2 border-ink/20 bg-chalk text-ink/70 shadow-card-light transition-all hover:-translate-y-0.5 hover:border-coral hover:text-coral"
      >
        {soundEnabled ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M11 5L6 9H3v6h3l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 010 7" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M11 5L6 9H3v6h3l5 4V5z" />
            <path d="M16 9l5 6M21 9l-5 6" />
          </svg>
        )}
      </button>
    </div>
  );
}
