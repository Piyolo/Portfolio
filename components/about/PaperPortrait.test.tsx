import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const motionPreference = vi.hoisted(() => ({ reduced: false }));

vi.mock("framer-motion", async (importOriginal) => {
  const actual = await importOriginal<typeof import("framer-motion")>();
  return {
    ...actual,
    useReducedMotion: () => motionPreference.reduced,
  };
});

import PaperPortrait from "./PaperPortrait";

describe("PaperPortrait", () => {
  beforeEach(() => {
    motionPreference.reduced = false;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  it("renders 48 composited shards without repeated SVG portrait images", () => {
    const { container } = render(<PaperPortrait />);
    expect(container.querySelectorAll("[data-paper-shard]")).toHaveLength(48);
    expect(container.querySelectorAll("svg image")).toHaveLength(0);
  });

  it("exposes the collage as a focusable gather target", () => {
    const { getByRole } = render(<PaperPortrait />);
    const img = getByRole("img", { name: /collage portrait cut into torn paper shards/i });
    expect(img).toHaveAttribute("tabindex", "0");
    expect(img.getAttribute("aria-label")).toMatch(/click or press enter/i);
  });

  it("still renders a static collage when motion is reduced", () => {
    motionPreference.reduced = true;
    const { container } = render(<PaperPortrait />);
    expect(container.querySelector("svg[role='img']")).toBeInTheDocument();
    expect(container.querySelectorAll("clipPath")).toHaveLength(48);
    expect(container.querySelectorAll(".shard-float")).toHaveLength(0);
  });
});
