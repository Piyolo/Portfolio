/* =====================================================================
   Freedom Wall — storage.

   Two interchangeable backends behind one interface:

   - PostgresStore: Neon via `pg` (pooled connection string), used when
     DATABASE_URL is set — this is production.
   - MemoryStore: an in-process fallback used when DATABASE_URL is
     missing, so the wall still works on `next dev` and local previews
     (cards reset on restart — clearly logged, never silent).

   The API route only ever talks to WallStore.
   ===================================================================== */

import { createHash, randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { WallDoc } from "./strokes";
import { firstOpenSlot, tiltFromId, type BoardPos } from "./board";
import type { WallCard } from "./card";

export type { WallCard };

export interface WallStore {
  list(limit: number): Promise<WallCard[]>;
  positions(): Promise<BoardPos[]>;
  create(card: {
    paper: string;
    strokes: WallDoc;
    ipHash: string;
  }): Promise<WallCard>;
  move(id: string, x: number, y: number, z: number): Promise<WallCard | null>;
  remove(id: string): Promise<boolean>;
}

export function hashIp(ip: string, pepper: string): string {
  return createHash("sha256").update(`${pepper}:${ip}`).digest("hex");
}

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

interface Row {
  id: string;
  paper: string;
  strokes: WallDoc;
  pos_x: number;
  pos_y: number;
  z: number;
  rot: number;
  created_at: Date;
}

function rowToCard(r: Row): WallCard {
  return {
    id: r.id,
    paper: r.paper,
    strokes: r.strokes,
    x: r.pos_x,
    y: r.pos_y,
    z: r.z,
    rot: r.rot,
    createdAt: r.created_at.toISOString(),
  };
}

/* ------------------------------ postgres ------------------------------ */

type PgPool = import("pg").Pool;

export class PostgresStore implements WallStore {
  private ready: Promise<void> | null = null;

  constructor(
    private pool: PgPool,
    private pepper: string,
  ) {}

  private ensure(): Promise<void> {
    if (!this.ready) {
      this.ready = this.pool.query(DDL).then(() => undefined);
    }
    return this.ready;
  }

  async list(limit: number): Promise<WallCard[]> {
    await this.ensure();
    const { rows } = await this.pool.query(
      `select * from wall_cards order by created_at desc limit $1`,
      [limit],
    );
    return (rows as Row[]).map(rowToCard);
  }

  async positions(): Promise<BoardPos[]> {
    await this.ensure();
    const { rows } = await this.pool.query(
      `select pos_x, pos_y from wall_cards`,
    );
    return (rows as { pos_x: number; pos_y: number }[]).map((r) => ({
      x: r.pos_x,
      y: r.pos_y,
    }));
  }

  async create(card: {
    paper: string;
    strokes: WallDoc;
    ipHash: string;
  }): Promise<WallCard> {
    await this.ensure();
    const slot = firstOpenSlot(await this.positions());
    const id = randomUUID();
    const rot = tiltFromId(id);
    const { rows } = await this.pool.query(
      `insert into wall_cards (id, paper, strokes, pos_x, pos_y, z, rot, ip_hash)
       values ($1, $2, $3, $4, $5, $6, $7, $8) returning *`,
      [id, card.paper, JSON.stringify(card.strokes), slot.x, slot.y, 10, rot, card.ipHash],
    );
    return rowToCard(rows[0] as Row);
  }

  async move(id: string, x: number, y: number, z: number): Promise<WallCard | null> {
    await this.ensure();
    const { rows } = await this.pool.query(
      `update wall_cards set pos_x = $2, pos_y = $3, z = $4 where id = $1 returning *`,
      [id, x, y, z],
    );
    return rows.length ? rowToCard(rows[0] as Row) : null;
  }

  async remove(id: string): Promise<boolean> {
    await this.ensure();
    const { rowCount } = await this.pool.query(
      `delete from wall_cards where id = $1`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  }
}

/* ------------------------------- memory ------------------------------- */

/** Dev fallback — survives hot reloads, resets when the server restarts. */
const globalStore = globalThis as unknown as { __wallMemory?: MemoryStore };

export class MemoryStore implements WallStore {
  private cards: WallCard[] = [];
  private zTop = 10;

  async list(limit: number): Promise<WallCard[]> {
    return this.cards.slice(0, limit);
  }

  async positions(): Promise<BoardPos[]> {
    return this.cards.map((c) => ({ x: c.x, y: c.y }));
  }

  async create(card: {
    paper: string;
    strokes: WallDoc;
    ipHash: string;
  }): Promise<WallCard> {
    const slot = firstOpenSlot(await this.positions());
    const id = randomUUID();
    const created: WallCard = {
      id,
      paper: card.paper,
      strokes: card.strokes,
      x: slot.x,
      y: slot.y,
      z: ++this.zTop,
      rot: tiltFromId(id),
      createdAt: new Date().toISOString(),
    };
    this.cards.unshift(created);
    return created;
  }

  async move(id: string, x: number, y: number, z: number): Promise<WallCard | null> {
    const card = this.cards.find((c) => c.id === id);
    if (!card) return null;
    card.x = x;
    card.y = y;
    card.z = z;
    this.zTop = Math.max(this.zTop, z);
    return card;
  }

  async remove(id: string): Promise<boolean> {
    const before = this.cards.length;
    this.cards = this.cards.filter((c) => c.id !== id);
    return this.cards.length < before;
  }
}

/* ------------------------------- factory ------------------------------ */

let storeSingleton: WallStore | null = null;

/**
 * The process-wide store: Postgres when DATABASE_URL is set, otherwise
 * the in-memory fallback (logged once so nobody mistakes it for prod).
 */
export function getStore(): WallStore {
  if (storeSingleton) return storeSingleton;
  const url = process.env.DATABASE_URL;
  if (url) {
    storeSingleton = new PostgresStore(
      new Pool({ connectionString: url, max: 3 }),
      process.env.WALL_IP_PEPPER ?? "wall-dev-pepper",
    );
  } else {
    console.warn(
      "[freedom-wall] DATABASE_URL is not set — using the in-memory store. Cards reset on restart.",
    );
    if (!globalStore.__wallMemory) globalStore.__wallMemory = new MemoryStore();
    storeSingleton = globalStore.__wallMemory;
  }
  return storeSingleton;
}
