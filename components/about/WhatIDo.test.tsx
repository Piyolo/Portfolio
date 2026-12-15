import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import WhatIDo from "./WhatIDo";

describe("WhatIDo", () => {
  it("renders the three capability titles", () => {
    render(<WhatIDo />);
    expect(screen.getByText("AI Workflows & Automation")).toBeInTheDocument();
    expect(screen.getByText("Full-Stack & Desktop Systems")).toBeInTheDocument();
    expect(screen.getByText("Mobile & Edge AI")).toBeInTheDocument();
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
    expect(screen.getByText("MC - Supervisor — built via multi-agent workflows")).toBeInTheDocument();
    expect(screen.getByText("IbajayEats & AccVote — web, API, deploy")).toBeInTheDocument();
    expect(screen.getByText("BlindSpot & FRS DTR — on-device ML")).toBeInTheDocument();
  });
});
