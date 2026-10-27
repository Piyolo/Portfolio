import { describe, expect, it } from "vitest";
import { readableText } from "./color";

describe("readableText", () => {
  it("picks ink on a light swatch and chalk on a dark one", () => {
    expect(readableText("#F5B841")).toBe("#211D19");
    expect(readableText("#1B3B8B")).toBe("#FFFDF7");
  });
});
