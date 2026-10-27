/**
 * Paper-cut collage geometry.
 *
 * The portrait is sliced into irregular torn-paper shards. The shards come
 * from a jittered grid: every interior grid vertex is nudged off its exact
 * cell corner by a seeded random offset, and each cell becomes a quad built
 * from four shared vertices — so neighbouring shards share an edge and the
 * composition tiles without gaps before the shards are pulled apart.
 *
 * The same `mulberry32` PRNG the TornEdge component uses, so the project
 * has one randomness idiom.
 */

export type Shard = {
  /** SVG path data for the shard polygon. */
  d: string;
  /** CSS polygon points, normalized to the portrait dimensions. */
  polygon: string;
  /** Centroid x in viewBox units. */
  cx: number;
  /** Centroid y in viewBox units. */
  cy: number;
  /** Static offset x in viewBox units — the shard is pulled off its cell. */
  dx: number;
  /** Static offset y in viewBox units. */
  dy: number;
  /** Idle float x amplitude in viewBox units. */
  fx: number;
  /** Idle float y amplitude in viewBox units. */
  fy: number;
  /** Idle float rotation in degrees. */
  fr: number;
  /** Float cycle length in seconds. */
  duration: number;
  /** Float start offset in seconds. */
  delay: number;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

type Pt = { x: number; y: number };

/**
 * Two intermediate points for one edge, displaced perpendicular to it so the
 * edge reads as torn rather than cut. The result is cached per edge and
 * always computed in canonical (lower-vertex-first) direction, so the two
 * cells that share an edge generate the *same* points and the tessellation
 * still tiles exactly.
 */
function tornEdge(
  a: Pt,
  b: Pt,
  key: string,
  cache: Map<string, Pt[]>,
  rnd: () => number,
): Pt[] {
  const cached = cache.get(key);
  if (cached) return cached;

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Pt[] = [];
  for (let k = 1; k <= 2; k++) {
    const t = k / 3;
    const off = (rnd() * 2 - 1) * len * 0.07;
    pts.push({ x: a.x + dx * t + nx * off, y: a.y + dy * t + ny * off });
  }
  cache.set(key, pts);
  return pts;
}

export function buildShards(opts: {
  cols: number;
  rows: number;
  width: number;
  height: number;
  seed: number;
  /** Max vertex displacement in viewBox units. Defaults to a third of a cell. */
  jitter?: number;
}): Shard[] {
  const { cols, rows, width, height, seed } = opts;
  const rnd = mulberry32(seed);
  const cellW = width / cols;
  const cellH = height / rows;
  const jitter = opts.jitter ?? Math.min(cellW, cellH) * 0.32;

  // Shared vertex grid — border vertices stay put so the composition never
  // spills outside the frame.
  const vx: number[][] = [];
  const vy: number[][] = [];
  for (let i = 0; i <= cols; i++) {
    vx[i] = [];
    vy[i] = [];
    for (let j = 0; j <= rows; j++) {
      const onBorder = i === 0 || i === cols || j === 0 || j === rows;
      vx[i][j] = i * cellW + (onBorder ? 0 : (rnd() * 2 - 1) * jitter);
      vy[i][j] = j * cellH + (onBorder ? 0 : (rnd() * 2 - 1) * jitter);
    }
  }

  const idx = (i: number, j: number) => i * (rows + 1) + j;
  const edges = new Map<string, Pt[]>();

  const shards: Shard[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const corners: Pt[] = [
        { x: vx[i][j], y: vy[i][j] },
        { x: vx[i + 1][j], y: vy[i + 1][j] },
        { x: vx[i + 1][j + 1], y: vy[i + 1][j + 1] },
        { x: vx[i][j + 1], y: vy[i][j + 1] },
      ];
      const cornerIdx = [
        idx(i, j),
        idx(i + 1, j),
        idx(i + 1, j + 1),
        idx(i, j + 1),
      ];

      // Walk the four edges, splicing in the shared torn points.
      const outline: Pt[] = [];
      for (let e = 0; e < 4; e++) {
        const a = corners[e];
        const b = corners[(e + 1) % 4];
        const ia = cornerIdx[e];
        const ib = cornerIdx[(e + 1) % 4];
        const forward = ia < ib;
        const key = forward ? `${ia}-${ib}` : `${ib}-${ia}`;
        const pts = tornEdge(
          forward ? a : b,
          forward ? b : a,
          key,
          edges,
          rnd,
        );
        outline.push(a, ...(forward ? pts : [...pts].reverse()));
      }

      const d =
        `M${round(outline[0].x)} ${round(outline[0].y)} ` +
        outline
          .slice(1)
          .map((p) => `L${round(p.x)} ${round(p.y)}`)
          .join(" ") +
        " Z";
      const polygon = outline
        .map((p) => `${round((p.x / width) * 100)}% ${round((p.y / height) * 100)}%`)
        .join(", ");

      const cx = corners.reduce((sum, p) => sum + p.x, 0) / 4;
      const cy = corners.reduce((sum, p) => sum + p.y, 0) / 4;

      // Pull the shard off its cell so the pieces read as separate paper
      // rather than cracked glass. The offset is in viewBox units, so it
      // scales with the portrait.
      const angle = rnd() * Math.PI * 2;
      const pull = 10 + rnd() * 14;
      const dx = Math.cos(angle) * pull;
      const dy = Math.sin(angle) * pull;

      // Idle float — subtle, continuous, and independent per shard.
      const fx = (rnd() * 2 - 1) * 14;
      const fy = (rnd() * 2 - 1) * 14;
      const fr = (rnd() * 2 - 1) * 0.6;
      const duration = 7 + rnd() * 4;
      const delay = rnd() * 4;

      shards.push({ d, polygon, cx, cy, dx, dy, fx, fy, fr, duration, delay });
    }
  }

  return shards;
}
