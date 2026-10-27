import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST, PATCH, DELETE } from "./route";

/* The route talks to getStore(); we swap in one in-memory store per
   test so nothing touches a real database and no state leaks between
   tests. hashIp stays real (pure sha256). */

vi.mock("@/lib/wall/store", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/wall/store")>();
  let current: import("@/lib/wall/store").WallStore = new original.MemoryStore();
  return {
    ...original,
    getStore: () => current,
    /** test-only: reset the shared store between tests */
    __resetStore: () => {
      current = new original.MemoryStore();
      return current;
    },
  };
});

let ipCounter = 0;
/** unique client IP per request so the route's in-memory rate windows
    never bleed between tests */
function req(
  url: string,
  init: RequestInit & { ip?: string } = {},
): Request {
  const { ip, ...rest } = init;
  const headers = new Headers(rest.headers);
  headers.set("x-forwarded-for", ip ?? `10.0.0.${++ipCounter}`);
  return new Request(`http://localhost${url}`, { ...rest, headers });
}

function validBody() {
  return {
    paper: "#F5B841",
    doc: {
      v: 1,
      strokes: [
        {
          tool: "pen",
          color: "#211D19",
          points: [
            { x: 0.2, y: 0.3 },
            { x: 0.5, y: 0.6 },
          ],
        },
      ],
    },
    hp: "",
  };
}

beforeEach(async () => {
  const mod = await import("@/lib/wall/store");
  (mod as unknown as { __resetStore: () => void }).__resetStore();
  process.env.WALL_IP_PEPPER = "test-pepper";
  delete process.env.WALL_ADMIN_SECRET;
});

describe("GET /api/wall", () => {
  it("returns a cards list with a short cache header", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("s-maxage=15");
    const data = await res.json();
    expect(data.cards).toEqual([]);
  });
});

describe("POST /api/wall", () => {
  it("creates a card at the first open slot with a tilt", async () => {
    const res = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()) }));
    expect(res.status).toBe(201);
    const { card } = await res.json();
    expect(card.paper).toBe("#F5B841");
    expect(card.x).toBe(12.5);
    expect(card.y).toBe(14);
    expect(Math.abs(card.rot)).toBeLessThanOrEqual(2);
    expect(card.strokes.strokes).toHaveLength(1);
  });

  it("places each new card at the next open slot", async () => {
    const first = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()) }));
    const a = (await first.json()).card;
    const second = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()) }));
    const b = (await second.json()).card;
    expect({ x: b.x, y: b.y }).not.toEqual({ x: a.x, y: a.y });
  });

  it("rejects malformed json", async () => {
    const res = await POST(req("/api/wall", { method: "POST", body: "{nope" }));
    expect(res.status).toBe(400);
  });

  it("rejects a bad paper colour", async () => {
    const body = { ...validBody(), paper: "tomato" };
    const res = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(body) }));
    expect(res.status).toBe(400);
  });

  it("rejects an invalid document (validation errors bubble up)", async () => {
    const body = { ...validBody(), doc: { v: 1, strokes: [{ tool: "laser", color: "#211D19", points: [{ x: 0, y: 0 }] }] } };
    const res = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(body) }));
    expect(res.status).toBe(400);
  });

  it("rejects an oversized body with 413", async () => {
    const big = JSON.stringify(validBody()).padEnd(210 * 1024, "x");
    const res = await POST(req("/api/wall", { method: "POST", body: big }));
    expect(res.status).toBe(413);
  });

  it("rate limits: one note per IP per 30s", async () => {
    const ip = "203.0.113.9";
    const first = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()), ip }));
    expect(first.status).toBe(201);
    const second = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()), ip }));
    expect(second.status).toBe(429);
    // a different visitor is unaffected
    const other = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()) }));
    expect(other.status).toBe(201);
  });

  it("honeypot: pretends success but stores nothing", async () => {
    const body = { ...validBody(), hp: "https://spam.example" };
    const res = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(body) }));
    expect(res.status).toBe(200);
    const list = await GET();
    const { cards } = await list.json();
    expect(cards).toHaveLength(0);
  });
});

describe("PATCH /api/wall", () => {
  it("moves a card and clamps the position into the board", async () => {
    const created = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()) }));
    const { card } = await created.json();

    const res = await PATCH(
      req("/api/wall", {
        method: "PATCH",
        body: JSON.stringify({ id: card.id, x: -40, y: 250, z: 42 }),
      }),
    );
    expect(res.status).toBe(200);
    const moved = (await res.json()).card;
    expect(moved.x).toBe(6); // clamped to BOARD_BOUNDS.min
    expect(moved.y).toBe(94); // clamped to BOARD_BOUNDS.max
    expect(moved.z).toBe(42);
  });

  it("404s for an unknown id", async () => {
    const res = await PATCH(
      req("/api/wall", { method: "PATCH", body: JSON.stringify({ id: "nope", x: 10, y: 10 }) }),
    );
    expect(res.status).toBe(404);
  });

  it("400s when position is missing or not finite", async () => {
    const created = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()) }));
    const { card } = await created.json();
    const bad = await PATCH(
      req("/api/wall", { method: "PATCH", body: JSON.stringify({ id: card.id, x: "left", y: 10 }) }),
    );
    expect(bad.status).toBe(400);
    const nan = await PATCH(
      req("/api/wall", { method: "PATCH", body: JSON.stringify({ id: card.id, x: NaN, y: 10 }) }),
    );
    expect(nan.status).toBe(400);
  });
});

describe("DELETE /api/wall", () => {
  it("403s when no admin secret is configured", async () => {
    const res = await DELETE(
      req("/api/wall", { method: "DELETE", body: JSON.stringify({ id: "x" }) }),
    );
    expect(res.status).toBe(403);
  });

  it("401s on a wrong secret", async () => {
    process.env.WALL_ADMIN_SECRET = "correct-horse";
    const res = await DELETE(
      req("/api/wall", {
        method: "DELETE",
        body: JSON.stringify({ id: "x" }),
        headers: { "x-wall-admin": "wrong" },
      }),
    );
    expect(res.status).toBe(401);
  });

  it("removes a card with the right secret", async () => {
    process.env.WALL_ADMIN_SECRET = "correct-horse";
    const created = await POST(req("/api/wall", { method: "POST", body: JSON.stringify(validBody()) }));
    const { card } = await created.json();

    const res = await DELETE(
      req("/api/wall", {
        method: "DELETE",
        body: JSON.stringify({ id: card.id }),
        headers: { "x-wall-admin": "correct-horse" },
      }),
    );
    expect(res.status).toBe(200);
    const list = await GET();
    const { cards } = await list.json();
    expect(cards).toHaveLength(0);
  });

  it("404s when the card is already gone", async () => {
    process.env.WALL_ADMIN_SECRET = "s3cret";
    const res = await DELETE(
      req("/api/wall", {
        method: "DELETE",
        body: JSON.stringify({ id: "00000000-0000-0000-0000-000000000000" }),
        headers: { "x-wall-admin": "s3cret" },
      }),
    );
    expect(res.status).toBe(404);
  });
});
