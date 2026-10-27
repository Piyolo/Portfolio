import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WhatIDo from "./WhatIDo";

describe("WhatIDo", () => {
  it("renders the three capability titles", () => {
    render(<WhatIDo />);
    expect(screen.getByText("Mobile Apps")).toBeInTheDocument();
    expect(screen.getByText("ML & Computer Vision")).toBeInTheDocument();
    expect(screen.getByText("Full-Stack Systems")).toBeInTheDocument();
  });

  it("numbers the capabilities", () => {
    render(<WhatIDo />);
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
  });

  it("shows the paper-cut portrait", () => {
    render(<WhatIDo />);
    expect(screen.getByRole("img", { name: /collage portrait/i })).toBeInTheDocument();
  });

  it("lists two proof points per capability", () => {
    render(<WhatIDo />);
    expect(screen.getByText("iSkolar — DOST Region VI scholars")).toBeInTheDocument();
    expect(screen.getByText("BlindSpot — on-device object detection")).toBeInTheDocument();
    expect(screen.getByText("Procurement system — DOST Aklan")).toBeInTheDocument();
  });
});
