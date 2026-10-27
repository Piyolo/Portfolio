import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { personalProjects } from "@/lib/data";
import ProjectCard from "./ProjectCard";

const vesper = personalProjects.find((p) => p.slug === "vesper")!;

// jsdom has no media playback — stub the two calls the card makes so the
// run stays free of "Not implemented" noise.
beforeAll(() => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(
    () => undefined as unknown as Promise<void>,
  );
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

describe("ProjectCard", () => {
  it("renders a muted, looping, inline video with the poster", () => {
    render(<ProjectCard project={vesper} index={0} />);
    const video = screen.getByTestId("project-video");
    expect(video).toHaveAttribute("src", "/showcase/personal/vesper.webm");
    expect(video).toHaveAttribute("loop");
    expect(video).toHaveAttribute("playsinline");
    // React sets muted as a DOM property on client render, never as an
    // attribute — the property is what mutes the video in a real browser.
    expect((video as HTMLVideoElement).muted).toBe(true);
    expect(video).toHaveAttribute("poster", "/showcase/personal/vesper.jpg");
  });

  it("links out to the live site", () => {
    render(<ProjectCard project={vesper} index={0} />);
    expect(screen.getByRole("link", { name: /open live/i })).toHaveAttribute(
      "href",
      "https://vesper-synth-steaive.vercel.app/",
    );
  });
});
