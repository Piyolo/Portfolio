import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// `next/image` derives its src from the build-time Next config, which Vitest
// does not load — without this the rendered src would be a /_next/image URL
// instead of the static path the real build emits (images.unoptimized).
vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    fill: _fill,
    ...rest
  }: React.ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }) => (
    <img src={typeof src === "string" ? src : (src as { src: string }).src} alt={alt ?? ""} {...rest} />
  ),
}));

import Milestones from "./Milestones";

describe("Milestones", () => {
  it("renders the four milestone photographs", () => {
    render(<Milestones />);
    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(4);
    expect(images[0]).toHaveAttribute("src", "/photos/milestone-techfest.jpg");
  });

  it("renders each caption", () => {
    render(<Milestones />);
    expect(screen.getByText("TechFest — on stage, headset mic and all")).toBeInTheDocument();
    expect(screen.getByText("caught mid-talk")).toBeInTheDocument();
  });
});
