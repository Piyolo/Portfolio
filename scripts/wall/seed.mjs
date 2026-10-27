/* =====================================================================
   Freedom Wall — seed script.

   Inserts a handful of hand-authored doodle notes so the wall isn't
   empty on first deploy. Uses the same DDL + slot/tilt logic as the app
   (imported via tsx-free plain JS reimplementation kept deliberately in
   sync — see lib/wall/store.ts).

   Usage:
     node scripts/wall/seed.mjs            # requires DATABASE_URL
     node scripts/wall/seed.mjs --clear    # wipe existing cards first

   Without DATABASE_URL it exits with a clear message (the running app
   falls back to its in-memory store for local demos).
   ===================================================================== */

import { createHash, randomUUID } from "node:crypto";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "[wall-seed] DATABASE_URL is not set.\n" +
      "  • local demo: skip this — `npm run dev` uses the in-memory store\n" +
      "  • production: export DATABASE_URL=postgresql://... and re-run",
  );
  process.exit(1);
}

const { default: pg } = await import("pg");
const pool = new pg.Pool({ connectionString: url, max: 1 });

const DDL = `
create table if not exists wall_cards (
  id         uuid primary key default gen_random_uuid(),
  paper      text not null,
  strokes    jsonb not null,
  pos_x      real not null default 50,
  pos_y      real not null default 50,
  z          int  not null default 0,
  rot        real not null default 0,
  ip_hash    text,
  created_at timestamptz not null default now()
);
create index if not exists wall_cards_created_idx on wall_cards (created_at desc);
`;

/* ------------------------- placement helpers ------------------------- */
/* Keep in sync with lib/wall/board.ts (firstOpenSlot / tiltFromId). */

const SLOT_COLS = [12.5, 31.25, 50, 68.75, 87.5];
const SLOT_ROWS = [14, 38, 62, 84];
const TAKEN_RADIUS = 13;

function firstOpenSlot(existing) {
  for (const y of SLOT_ROWS) {
    for (const x of SLOT_COLS) {
      if (!existing.some((p) => Math.hypot(p.x - x, p.y - y) < TAKEN_RADIUS)) {
        return { x, y };
      }
    }
  }
  const i = existing.length % (SLOT_COLS.length * SLOT_ROWS.length);
  return { x: SLOT_COLS[i % SLOT_COLS.length], y: SLOT_ROWS[Math.floor(i / SLOT_COLS.length)] };
}

function tiltFromId(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) | 0;
  return ((h >>> 0) % 400) / 100 - 2;
}

/* --------------------------- stroke helpers -------------------------- */

const p = (x, y) => ({ x, y });

/** sample a cubic bezier into normalized points */
function curve(x0, y0, cx, cy, x1, y1, n = 18) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push(
      p(
        u * u * u * x0 + 3 * u * u * t * cx + 3 * u * t * t * cx + t * t * t * x1,
        u * u * u * y0 + 3 * u * u * t * cy + 3 * u * t * t * cy + t * t * t * y1,
      ),
    );
  }
  return pts;
}

const line = (x0, y0, x1, y1, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => p(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n));

const stroke = (tool, color, points) => ({ tool, color, points });
const doc = (...strokes) => ({ v: 1, strokes });

/* ----------------------------- the doodles --------------------------- */

const SUN = doc(
  stroke("marker", "#E4572E", [
    ...curve(0.5, 0.32, 0.66, 0.32, 0.66, 0.48, 6),
    ...curve(0.66, 0.48, 0.66, 0.64, 0.5, 0.64, 6),
    ...curve(0.5, 0.64, 0.34, 0.64, 0.34, 0.48, 6),
    ...curve(0.34, 0.48, 0.34, 0.32, 0.5, 0.32, 6),
  ]),
  // rays
  stroke("pen", "#F5B841", [...line(0.5, 0.18, 0.5, 0.26), ...line(0.5, 0.74, 0.5, 0.82), ...line(0.2, 0.48, 0.28, 0.48), ...line(0.72, 0.48, 0.8, 0.48)]),
  stroke("pen", "#F5B841", [...line(0.28, 0.26, 0.33, 0.31), ...line(0.67, 0.65, 0.72, 0.7), ...line(0.72, 0.26, 0.67, 0.31), ...line(0.33, 0.65, 0.28, 0.7)]),
  // smile
  stroke("pencil", "#211D19", curve(0.43, 0.5, 0.5, 0.58, 0.57, 0.5, 10)),
  stroke("pencil", "#211D19", [p(0.44, 0.42), p(0.45, 0.41)]),
  stroke("pencil", "#211D19", [p(0.55, 0.42), p(0.56, 0.41)]),
);

const HEART = doc(
  stroke("crayon", "#C22460", [
    ...curve(0.5, 0.78, 0.2, 0.55, 0.26, 0.34, 12),
    ...curve(0.26, 0.34, 0.32, 0.2, 0.5, 0.32, 12),
    ...curve(0.5, 0.32, 0.68, 0.2, 0.74, 0.34, 12),
    ...curve(0.74, 0.34, 0.8, 0.55, 0.5, 0.78, 12),
  ]),
  stroke("pencil", "#211D19", line(0.47, 0.44, 0.44, 0.52, 6)),
  stroke("pencil", "#211D19", line(0.56, 0.44, 0.59, 0.52, 6)),
);

const HOUSE = doc(
  stroke("pen", "#211D19", [...line(0.28, 0.46, 0.28, 0.76, 8), ...line(0.28, 0.76, 0.72, 0.76, 8), ...line(0.72, 0.76, 0.72, 0.46, 8)]),
  stroke("pen", "#211D19", [...line(0.24, 0.47, 0.5, 0.26, 8), ...line(0.5, 0.26, 0.76, 0.47, 8)]),
  stroke("marker", "#0E7C7B", line(0.44, 0.76, 0.44, 0.58, 6)),
  stroke("marker", "#0E7C7B", line(0.56, 0.76, 0.56, 0.58, 6)),
  stroke("marker", "#0E7C7B", line(0.44, 0.58, 0.56, 0.58, 4)),
  stroke("pencil", "#F5B841", line(0.62, 0.36, 0.68, 0.36, 4)),
  // chimney smoke
  stroke("pencil", "#57504A", [...curve(0.66, 0.3, 0.7, 0.24, 0.66, 0.18, 6)]),
);

const STAR = doc(
  stroke("marker", "#4D7CFE", [
    ...line(0.5, 0.2, 0.58, 0.44, 6),
    ...line(0.58, 0.44, 0.82, 0.46, 6),
    ...line(0.82, 0.46, 0.63, 0.6, 6),
    ...line(0.63, 0.6, 0.7, 0.82, 6),
    ...line(0.7, 0.82, 0.5, 0.69, 6),
    ...line(0.5, 0.69, 0.3, 0.82, 6),
    ...line(0.3, 0.82, 0.37, 0.6, 6),
    ...line(0.37, 0.6, 0.18, 0.46, 6),
    ...line(0.18, 0.46, 0.42, 0.44, 6),
    ...line(0.42, 0.44, 0.5, 0.2, 6),
  ]),
  stroke("pencil", "#E4572E", curve(0.35, 0.3, 0.5, 0.24, 0.65, 0.3, 8)),
);

const NOTES = [
  { paper: "#F5B841", strokes: SUN },
  { paper: "#0E7C7B", strokes: HEART },
  { paper: "#FFFDF7", strokes: HOUSE },
  { paper: "#E4572E", strokes: STAR },
];

/* ------------------------------- run -------------------------------- */

try {
  await pool.query(DDL);

  if (process.argv.includes("--clear")) {
    const { rowCount } = await pool.query("delete from wall_cards");
    console.log(`[wall-seed] cleared ${rowCount} existing card(s)`);
  }

  const { rows: existingRows } = await pool.query("select pos_x, pos_y from wall_cards");
  const existing = existingRows.map((r) => ({ x: r.pos_x, y: r.pos_y }));

  const pepper = process.env.WALL_IP_PEPPER ?? "wall-dev-pepper";
  const ipHash = createHash("sha256").update(`${pepper}:seed`).digest("hex");

  let i = 0;
  for (const note of NOTES) {
    const id = randomUUID();
    const slot = firstOpenSlot(existing);
    existing.push(slot);
    await pool.query(
      `insert into wall_cards (id, paper, strokes, pos_x, pos_y, z, rot, ip_hash)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, note.paper, JSON.stringify(note.strokes), slot.x, slot.y, 10 - i, tiltFromId(id), ipHash],
    );
    i += 1;
    console.log(`[wall-seed] +1 note (${note.paper}) at ${slot.x}%, ${slot.y}%`);
  }
  console.log(`[wall-seed] done — ${i} notes seeded`);
} catch (err) {
  console.error("[wall-seed] failed:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
