import { describe, expect, it } from "vitest";
import { ROUTES, isActive, normalizePath } from "./routes";

describe("normalizePath", () => {
  it("strips trailing slashes but keeps the root as /", () => {
    expect(normalizePath("/work/")).toBe("/work");
    expect(normalizePath("/work")).toBe("/work");
    expect(normalizePath("/")).toBe("/");
    expect(normalizePath("")).toBe("/");
  });
});

describe("isActive", () => {
  it("matches the route regardless of the trailing slash", () => {
    expect(isActive("/work/", "work")).toBe(true);
    expect(isActive("/work", "work")).toBe(true);
    expect(isActive("/contact/", "work")).toBe(false);
    expect(isActive("/", "about")).toBe(false);
    expect(isActive("/", "whatido")).toBe(true);
    expect(isActive("/about/", "about")).toBe(true);
  });
});
