import { PH_RINGS } from "@/lib/philippines";
import { IBAJAY_POINT, PH_BOUNDS, ringToPath } from "@/lib/phMap";

/** The same archipelago as flat paper — the no-WebGL / reduced-motion view. */
export default function PhilippinesStatic() {
  const w = PH_BOUNDS.width + 1.6;
  const h = PH_BOUNDS.height + 1.6;
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <svg
        viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`}
        className="h-full w-full"
        role="img"
        aria-label="Map of the Philippines with a marker on Ibajay, Aklan"
      >
        {PH_RINGS.map((ring, i) => (
          <path
            key={i}
            d={ringToPath(ring)}
            /* islands re-cut from the current paper stock so the map flips
               with the theme; the tan coastline stays put */
            style={{
              fill: [
                "rgb(var(--c-chalk))",
                "color-mix(in srgb, rgb(var(--c-chalk)) 94%, rgb(var(--c-kraft)))",
                "color-mix(in srgb, rgb(var(--c-chalk)) 88%, rgb(var(--c-kraft)))",
                "color-mix(in srgb, rgb(var(--c-chalk)) 97%, rgb(var(--c-kraft)))",
              ][i % 4],
            }}
            stroke="#C9B48E"
            strokeWidth={0.045}
          />
        ))}
        <circle cx={IBAJAY_POINT.x} cy={-IBAJAY_POINT.y} r={0.3} fill="#E4572E" opacity={0.25} />
        <circle cx={IBAJAY_POINT.x} cy={-IBAJAY_POINT.y} r={0.15} fill="#E4572E" stroke="#FFFDF7" strokeWidth={0.05} />
        <text
          x={IBAJAY_POINT.x + 0.35}
          y={-IBAJAY_POINT.y - 0.25}
          fontSize={0.42}
          style={{ fill: "rgb(var(--c-ink))" }}
          fontFamily="ui-monospace, monospace"
          fontWeight={700}
        >
          Ibajay, Aklan
        </text>
      </svg>
    </div>
  );
}
