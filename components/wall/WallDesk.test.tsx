import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import WallDesk from "./WallDesk";
import type { WallCard } from "@/lib/wall/card";

/* ---- canvas 2D: jsdom has no context, so hand it a recording stub ---- */
type Ctx = CanvasRenderingContext2D;

function stubCtx(): Ctx {
  const noop = () => {};
  return {
    globalAlpha: 1,
    strokeStyle: "",
    fillStyle: "",
    lineCap: "butt",
    lineJoin: "miter",
    lineWidth: 1,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    stroke: noop,
    fill: noop,
    clearRect: noop,
    setTransform: noop,
    save: noop,
    restore: noop,
  } as unknown as Ctx;
}

beforeEach(() => {
  // element rects are all zeros in jsdom — give them a real size
  vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({
    width: 440,
    height: 440,
    left: 0,
    top: 0,
    right: 440,
    bottom: 440,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(stubCtx());
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const fetchMock = vi.fn();

function pointer(el: Element, type: string, x: number, y: number, id = 1) {
  // clientX/clientY are read-only on real Event prototypes, so
  // testing-library's fireEvent silently drops them via Object.assign.
  // Build the event with own (writable) properties and hand it to
  // fireEvent directly — it's still act-wrapped, so React flushes
  // the state updates from these pointer events synchronously.
  const ev = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(ev, "clientX", { value: x, writable: true, configurable: true });
  Object.defineProperty(ev, "clientY", { value: y, writable: true, configurable: true });
  Object.defineProperty(ev, "pointerId", { value: id, writable: true, configurable: true });
  Object.defineProperty(ev, "pointerType", { value: "mouse", writable: true, configurable: true });
  fireEvent(el, ev);
}

function drawSquiggle(canvas: Element) {
  pointer(canvas, "pointerdown", 40, 40);
  pointer(canvas, "pointermove", 120, 90);
  pointer(canvas, "pointermove", 220, 60);
  pointer(canvas, "pointermove", 320, 140);
  pointer(canvas, "pointerup", 320, 140);
}

describe("WallDesk", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the supplies rail and the note", () => {
    render(<WallDesk onPosted={() => {}} />);
    expect(screen.getByText("paper")).toBeInTheDocument();
    expect(screen.getByText("tool")).toBeInTheDocument();
    expect(screen.getByText("ink")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /stick it on the wall/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/drawing note/i)).toBeInTheDocument();
  });

  it("lets you swap tool and colours mid-edit", () => {
    render(<WallDesk onPosted={() => {}} />);
    const marker = screen.getByRole("button", { name: /marker/i });
    fireEvent.click(marker);
    expect(marker).toHaveAttribute("aria-pressed", "true");

    const tealPaper = screen.getByRole("button", { name: "paper: teal" });
    fireEvent.click(tealPaper);
    expect(tealPaper).toHaveAttribute("aria-pressed", "true");

    const coralInk = screen.getByRole("button", { name: "ink: #E4572E" });
    fireEvent.click(coralInk);
    expect(coralInk).toHaveAttribute("aria-pressed", "true");

    // pen is no longer the active tool
    expect(screen.getByRole("button", { name: "pen" })).toHaveAttribute("aria-pressed", "false");
  });

  it("requires ink before sticking, then POSTs the drawing", async () => {
    const onPosted = vi.fn();
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ card: { id: "c1", paper: "#F5B841", x: 12.5, y: 14 } satisfies Partial<WallCard> }),
    });

    render(<WallDesk onPosted={onPosted} />);
    const stick = screen.getByRole("button", { name: /stick it on the wall/i });

    // empty note → refuses, no network call
    fireEvent.click(stick);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent(/draw something first/i);

    // draw one stroke
    const canvas = screen.getByLabelText(/drawing note/i);
    drawSquiggle(canvas);
    expect(stick).toBeEnabled();

    fireEvent.click(stick);
    await waitFor(() => expect(onPosted).toHaveBeenCalledTimes(1));

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/wall");
    expect(init.method).toBe("POST");
    const body = JSON.parse(init.body as string);
    expect(body.paper).toBe("#F5B841");
    expect(body.hp).toBe(""); // honeypot always sent
    expect(body.doc.v).toBe(1);
    expect(body.doc.strokes).toHaveLength(1);
    expect(body.doc.strokes[0].tool).toBe("pen");
    // normalized coordinates inside the note
    for (const pt of body.doc.strokes[0].points) {
      expect(pt.x).toBeGreaterThanOrEqual(0);
      expect(pt.x).toBeLessThanOrEqual(1);
      expect(pt.y).toBeGreaterThanOrEqual(0);
      expect(pt.y).toBeLessThanOrEqual(1);
    }
    // cleared after posting
    expect(screen.getByRole("status")).toHaveTextContent(/stuck/i);
  });

  it("keeps the drawing when the POST fails", async () => {
    const onPosted = vi.fn();
    fetchMock.mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ error: "slow down — one note per half minute" }),
    });

    render(<WallDesk onPosted={onPosted} />);
    drawSquiggle(screen.getByLabelText(/drawing note/i));
    fireEvent.click(screen.getByRole("button", { name: /stick it on the wall/i }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(/couldn't stick it/i),
    );
    expect(screen.getByRole("status")).toHaveTextContent(/slow down/);
    expect(onPosted).not.toHaveBeenCalled();
    // the stick button is live again and the ink survived
    expect(screen.getByRole("button", { name: /stick it on the wall/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /clear/i })).toBeEnabled();
  });

  it("undo removes the last stroke and clear empties the note (both undoable)", () => {
    render(<WallDesk onPosted={() => {}} />);
    const canvas = screen.getByLabelText(/drawing note/i);
    const clear = screen.getByRole("button", { name: /clear/i });
    const undo = screen.getByRole("button", { name: /undo/i });

    expect(undo).toBeDisabled();
    expect(clear).toBeDisabled();

    drawSquiggle(canvas); // stroke 1
    drawSquiggle(canvas); // stroke 2
    expect(clear).toBeEnabled();

    fireEvent.click(undo); // back to 1 stroke → clear still enabled
    expect(clear).toBeEnabled();

    fireEvent.click(clear); // empty
    expect(clear).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(/cleared/i);

    fireEvent.click(undo); // clear undone → ink back
    expect(clear).toBeEnabled();
  });

  it("shows a friendly message while the honeypot is untouched", () => {
    render(<WallDesk onPosted={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent(/no typing allowed/i);
    const honey = document.querySelector('input[name="wall-website"]') as HTMLInputElement;
    expect(honey).toBeInTheDocument();
    expect(honey.getAttribute("tabindex")).toBe("-1");
  });
});
