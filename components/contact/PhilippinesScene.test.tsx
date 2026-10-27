import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@react-three/fiber", () => ({
  Canvas: () => <div data-testid="canvas" />,
  useFrame: () => {},
  useThree: () => ({}),
}));

import PhilippinesScene from "./PhilippinesScene";

describe("PhilippinesScene", () => {
  beforeEach(() => {
    vi.stubGlobal("HTMLElement", HTMLElement);
    HTMLElement.prototype.setPointerCapture = vi.fn();
    HTMLElement.prototype.releasePointerCapture = vi.fn();
  });

  it("labels the marker from the owner's point of view", () => {
    render(<PhilippinesScene />);
    expect(screen.getByText("I am here · Ibajay")).toBeInTheDocument();
    expect(screen.queryByText("you are here · Ibajay")).not.toBeInTheDocument();
  });

  it("does not start a map drag when a zoom control is pressed", () => {
    render(<PhilippinesScene />);
    const map = screen.getByRole("img", { name: /interactive 3d map/i });

    fireEvent.pointerDown(screen.getByRole("button", { name: "Zoom in" }), {
      pointerId: 1,
    });

    expect(map).not.toHaveClass("cursor-grabbing");
  });
});
