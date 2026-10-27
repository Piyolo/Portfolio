import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ResumeTab, { RESUME_FILE } from "./ResumeTab";

describe("ResumeTab", () => {
  it("starts closed and exposes the toggle state", () => {
    render(<ResumeTab />);
    const toggle = screen.getByRole("button", { name: /download résumé/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens a panel with a direct download of the résumé", () => {
    render(<ResumeTab />);
    const toggle = screen.getByRole("button", { name: /download résumé/i });
    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const panel = screen.getByRole("dialog", { name: /résumé download/i });
    expect(panel).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /download résumé/i });
    expect(link).toHaveAttribute("href", RESUME_FILE);
    expect(link).toHaveAttribute("download", "Piolo-Mangilog-Resume.pdf");
    expect(RESUME_FILE).toBe("/Piolo-Mangilog-Resume.pdf");
  });

  it("closes with Escape and moves focus back to the tab", () => {
    render(<ResumeTab />);
    const toggle = screen.getByRole("button", { name: /download résumé/i });
    fireEvent.click(toggle);
    fireEvent.keyDown(document, { key: "Escape" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);
  });
});
