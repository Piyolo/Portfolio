import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import IdCard from "./IdCard";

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

describe("IdCard", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
  });

  it("shows the holder, role and id number", () => {
    render(<IdCard />);
    expect(screen.getByText("Piolo V. Mangilog")).toBeInTheDocument();
    expect(screen.getByText("Software Engineer")).toBeInTheDocument();
    expect(screen.getByText("PM-2026-0417")).toBeInTheDocument();
    expect(screen.getByText("OPEN TO WORK")).toBeInTheDocument();
  });

  it("stacks the professional photo and the masked photo in one frame", () => {
    const { container } = render(<IdCard />);
    const frame = container.querySelector("[data-photo-frame]");
    expect(frame).toBeInTheDocument();
    const images = frame?.querySelectorAll("img") ?? [];
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute("src", "/profile.jpg");
    expect(images[1]).toHaveAttribute("src", "/profile-masked.jpg");
  });

  it("keeps the masked layer invisible until the frame is hovered", () => {
    const { container } = render(<IdCard />);
    const masked = container.querySelector("[data-masked-layer]");
    expect(masked).toHaveClass("opacity-0");
    expect(masked).toHaveClass("group-hover:opacity-100");
  });
});
