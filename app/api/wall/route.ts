/* =====================================================================
   Freedom Wall API — /api/wall

   GET    list cards (cap 300, short CDN cache)
   POST   create a card   (validate + 1/30s per IP hash + honeypot)
   PATCH  move a card     (clamped, 60/min per IP hash)
   DELETE remove a card   (admin secret, constant-time compare)

   All business logic lives in lib/wall/* so it stays unit-testable;
   this file is the HTTP shell.
   ===================================================================== */

import { createHash, timingSafeEqual } from "node:crypto";
import { getStore, hashIp, type WallCard } from "@/lib/wall/store";
import { validateDoc } from "@/lib/wall/validate";
import { RATE_RULES, windowOf, type RateRule } from "@/lib/wall/rateLimit";
import { clampToBoard } from "@/lib/wall/board";
import type { WallDoc } from "@/lib/wall/strokes";

export const runtime = "nodejs";
// The wall changes at runtime — never snapshot GET at build time.
export const dynamic = "force-dynamic";

const MAX_BODY = 200 * 1024; // 200KB — generous for 80 validated strokes
const MAX_CARDS = 300;

/* --------------------------- rate limiting ---------------------------- */

const windows = new Map<string, number[]>();

function allow(key: string, rule: RateRule): boolean {
  const now = Date.now();
  const { allowed, kept } = windowOf(windows.get(key) ?? [], now, rule);
  if (allowed) kept.push(now);
  windows.set(key, kept);
  // keep the map from growing without bound
  if (windows.size > 5000) {
    const cutoff = now - Math.max(...Object.values(RATE_RULES).map((r) => r.windowMs));
    windows.forEach((v, k) => {
      if (v.every((t) => t <= cutoff)) windows.delete(k);
    });
  }
  return allowed;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

function rateKey(req: Request, pepper: string): string {
  return hashIp(clientIp(req), pepper);
}

const pepper = () => process.env.WALL_IP_PEPPER ?? "wall-dev-pepper";

/* ------------------------------ helpers ------------------------------- */

interface PostBody {
  paper?: unknown;
  /** the whole drawing document: { v: 1, strokes: [...] } */
  doc?: unknown;
  hp?: unknown; // honeypot — bots fill it
}

function json(data: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(data), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json", ...(init.headers ?? {}) },
  });
}

function cardOut(c: WallCard) {
  return {
    id: c.id,
    paper: c.paper,
    strokes: c.strokes,
    x: c.x,
    y: c.y,
    z: c.z,
    rot: c.rot,
    createdAt: c.createdAt,
  };
}

/* ------------------------------- routes ------------------------------- */

export async function GET() {
  const cards = await getStore().list(MAX_CARDS);
  return json(
    { cards: cards.map(cardOut) },
    { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=60" } },
  );
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > MAX_BODY) {
    return json({ error: "note too large" }, { status: 413 });
  }

  let body: PostBody;
  try {
    body = JSON.parse(raw) as PostBody;
  } catch {
    return json({ error: "invalid json" }, { status: 400 });
  }

  // Honeypot: pretend success, store nothing.
  if (typeof body.hp === "string" && body.hp !== "") {
    return json({ ok: true });
  }

  if (!allow(`post:${rateKey(req, pepper())}`, RATE_RULES.post)) {
    return json({ error: "slow down — one note per half minute" }, { status: 429 });
  }

  if (typeof body.paper !== "string" || !/^#[0-9a-fA-F]{6}$/.test(body.paper)) {
    return json({ error: "pick a paper colour" }, { status: 400 });
  }

  const check = validateDoc(body.doc);
  if (!check.ok) {
    return json({ error: check.reason }, { status: 400 });
  }

  const card = await getStore().create({
    paper: body.paper,
    strokes: body.doc as WallDoc,
    ipHash: rateKey(req, pepper()),
  });
  return json({ card: cardOut(card) }, { status: 201 });
}

interface PatchBody {
  id?: unknown;
  x?: unknown;
  y?: unknown;
  z?: unknown;
}

export async function PATCH(req: Request) {
  if (!allow(`patch:${rateKey(req, pepper())}`, RATE_RULES.patch)) {
    return json({ error: "too many moves" }, { status: 429 });
  }

  let body: PatchBody;
  try {
    body = (await req.json()) as PatchBody;
  } catch {
    return json({ error: "invalid json" }, { status: 400 });
  }

  if (typeof body.id !== "string" || !body.id) {
    return json({ error: "missing id" }, { status: 400 });
  }
  if (typeof body.x !== "number" || typeof body.y !== "number") {
    return json({ error: "missing position" }, { status: 400 });
  }
  if (!Number.isFinite(body.x) || !Number.isFinite(body.y)) {
    return json({ error: "bad position" }, { status: 400 });
  }

  const z = typeof body.z === "number" && Number.isFinite(body.z)
    ? Math.min(10_000, Math.max(0, Math.round(body.z)))
    : 10;

  const card = await getStore().move(
    body.id,
    clampToBoard(body.x),
    clampToBoard(body.y),
    z,
  );
  if (!card) return json({ error: "not found" }, { status: 404 });
  return json({ card: cardOut(card) });
}

export async function DELETE(req: Request) {
  const secret = process.env.WALL_ADMIN_SECRET;
  if (!secret) {
    return json({ error: "admin disabled" }, { status: 403 });
  }
  const given = req.headers.get("x-wall-admin") ?? "";
  // constant-time compare over equal-length buffers
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  if (!timingSafeEqual(a, b)) {
    return json({ error: "nope" }, { status: 401 });
  }

  let id: string | null = null;
  try {
    const body = (await req.json()) as { id?: unknown };
    if (typeof body.id === "string") id = body.id;
  } catch {
    id = new URL(req.url).searchParams.get("id");
  }
  if (!id) return json({ error: "missing id" }, { status: 400 });

  const removed = await getStore().remove(id);
  if (!removed) return json({ error: "not found" }, { status: 404 });
  return json({ ok: true });
}
