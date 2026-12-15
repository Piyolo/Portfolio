import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ContactHero from "./ContactHero";
import { RESUME_DOCX, RESUME_PDF } from "@/lib/resume";

describe("ContactHero", () => {
  it("offers PDF and DOCX résumé downloads", () => {
    render(<ContactHero />);

    const pdf = screen.getByRole("link", { name: /download pdf/i });
    expect(pdf).toHaveAttribute("href", RESUME_PDF);
    expect(pdf).toHaveAttribute("download", "Piolo-Mangilog-Resume.pdf");

    const docx = screen.getByRole("link", { name: /download docx/i });
    expect(docx).toHaveAttribute("href", RESUME_DOCX);
    expect(docx).toHaveAttribute("download", "Piolo-Mangilog-Resume.docx");
  });
});
