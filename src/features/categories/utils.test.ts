import { describe, expect, it } from "vitest";
import { isSpanish } from "./utils";

describe("isSpanish", () => {
  it("matches es and regional variants only", () => {
    expect(isSpanish("es")).toBe(true);
    expect(isSpanish("es-CU")).toBe(true);
    expect(isSpanish("en")).toBe(false);
    expect(isSpanish(undefined)).toBe(false);
  });
});
