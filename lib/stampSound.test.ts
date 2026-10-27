import { describe, expect, it, vi } from "vitest";
import { playThunk } from "./stampSound";

function fakeContext() {
  const started: string[] = [];
  const node = () => ({
    frequency: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    },
    gain: {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
      value: 1,
    },
    type: "",
    connect: vi.fn(() => node()),
    start: vi.fn(() => started.push("start")),
    stop: vi.fn(),
  });
  return {
    started,
    ctx: {
      currentTime: 0,
      sampleRate: 48000,
      createOscillator: vi.fn(() => node()),
      createBuffer: vi.fn(() => ({ getChannelData: () => new Float32Array(10) })),
      createBufferSource: vi.fn(() => node()),
      createBiquadFilter: vi.fn(() => node()),
      createGain: vi.fn(() => node()),
      destination: {},
    } as unknown as AudioContext,
  };
}

describe("playThunk", () => {
  it("synthesises a thump and a noise burst", () => {
    const { ctx, started } = fakeContext();
    playThunk(ctx);
    expect(ctx.createOscillator).toHaveBeenCalled();
    expect(ctx.createBufferSource).toHaveBeenCalled();
    expect(started.length).toBeGreaterThan(0);
  });
});
