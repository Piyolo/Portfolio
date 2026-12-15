import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ResumeTab from "./ResumeTab";
import { RESUME_DOCX, RESUME_PDF } from "@/lib/resume";

describe("ResumeTab", () => {
  it("starts closed and exposes the toggle state", () => {
    render(<ResumeTab />);
    const toggle = screen.getByRole("button", { name: /download résumé/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens a panel with PDF and DOCX downloads of the résumé", () => {
    render(<ResumeTab />);
    const toggle = screen.getByRole("button", { name: /download résumé/i });
    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const panel = screen.getByRole("dialog", { name: /résumé download/i });
    expect(panel).toBeInTheDocument();

    const pdf = screen.getByRole("link", { name: /download pdf/i });
    expect(pdf).toHaveAttribute("href", RESUME_PDF);
    expect(pdf).toHaveAttribute("download", "Piolo-Mangilog-Resume.pdf");

    const docx = screen.getByRole("link", { name: /download docx/i });
    expect(docx).toHaveAttribute("href", RESUME_DOCX);
    expect(docx).toHaveAttribute("download", "Piolo-Mangilog-Resume.docx");

    expect(RESUME_PDF).toBe("/Piolo-Mangilog-Resume.pdf");
    expect(RESUME_DOCX).toBe("/Piolo-Mangilog-Resume.docx");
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
