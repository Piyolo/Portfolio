import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  usePathname: () => "/work/",
}));

import Nav from "./Nav";
import { ROUTES } from "@/lib/routes";

const norm = (path: string) => path.replace(/\/+$/, "") || "/";

const navItem = (name: string) =>
  within(screen.getByRole("list")).getByRole("link", { name });

describe("Nav", () => {
  it("links to the four routes", () => {
    render(<Nav />);
    expect(norm(navItem("What I Do").getAttribute("href") ?? "")).toBe(norm(ROUTES.whatido));
    expect(norm(navItem("About me").getAttribute("href") ?? "")).toBe(norm(ROUTES.about));
    expect(norm(navItem("Works").getAttribute("href") ?? "")).toBe(norm(ROUTES.work));
    expect(norm(navItem("Contact").getAttribute("href") ?? "")).toBe(norm(ROUTES.contact));
  });

  it("marks the current route with aria-current", () => {
    render(<Nav />);
    expect(navItem("Works")).toHaveAttribute("aria-current", "page");
    expect(navItem("What I Do")).not.toHaveAttribute("aria-current");
  });
});
