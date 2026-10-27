import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollToElement } from "./scroll";

afterEach(() => {
  delete (window as unknown as { __lenis?: unknown }).__lenis;
});

describe("scrollToElement", () => {
  it("uses lenis when a smooth-scroll instance is registered", () => {
    const scrollTo = vi.fn();
    (window as unknown as { __lenis?: unknown }).__lenis = { scrollTo };
    const el = document.createElement("div");
    scrollToElement(el, { smooth: true, offset: -80 });
    expect(scrollTo).toHaveBeenCalledWith(el, expect.objectContaining({ offset: -80 }));
  });

  it("falls back to scrollIntoView when lenis is absent", () => {
    const el = document.createElement("div");
    el.scrollIntoView = vi.fn();
    scrollToElement(el, { smooth: false });
    expect(el.scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
  });

  it("does nothing when the element is null", () => {
    expect(() => scrollToElement(null)).not.toThrow();
  });
});
