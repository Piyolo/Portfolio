import { PH_RINGS, IBAJAY } from "./philippines";

/**
 * Shared equirectangular projection for the 3D scene and the static SVG
 * fallback, so both draw exactly the same archipelago. Units are arbitrary
 * "map units" — x east, y north — with the archipelago centred on the origin.
 */
const lons = PH_RINGS.flat().map(([lon]) => lon);
const lats = PH_RINGS.flat().map(([, lat]) => lat);
const minLon = Math.min(...lons);
const maxLon = Math.max(...lons);
const minLat = Math.min(...lats);
const maxLat = Math.max(...lats);

const centerLon = (minLon + maxLon) / 2;
const centerLat = (minLat + maxLat) / 2;
const lonScale = Math.cos((centerLat * Math.PI) / 180);
const UNITS = 12 / Math.max((maxLon - minLon) * lonScale, maxLat - minLat);

export function project(lon: number, lat: number): { x: number; y: number } {
  return {
    x: (lon - centerLon) * lonScale * UNITS,
    y: (lat - centerLat) * UNITS,
  };
}

export const PH_BOUNDS = {
  width: (maxLon - minLon) * lonScale * UNITS,
  height: (maxLat - minLat) * UNITS,
};

export const IBAJAY_POINT = project(IBAJAY.lon, IBAJAY.lat);

/** SVG path for one island, in a viewBox centred on the archipelago. */
export function ringToPath(ring: [number, number][]): string {
  return (
    ring
      .map(([lon, lat], i) => {
        const { x, y } = project(lon, lat);
        return `${i === 0 ? "M" : "L"}${x.toFixed(3)},${(-y).toFixed(3)}`;
      })
      .join(" ") + " Z"
  );
}
