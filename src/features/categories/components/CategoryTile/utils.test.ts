import { describe, expect, it } from "vitest";
import { getCategoryIcon, getInitial } from "./utils";

describe("getCategoryIcon", () => {
  it("knows the icons of the suggestions only", () => {
    expect(getCategoryIcon("heart-pulse")).toBeDefined();
    expect(getCategoryIcon("rocket")).toBeUndefined();
    expect(getCategoryIcon(undefined)).toBeUndefined();
  });
});

describe("getInitial", () => {
  it("uppercases the first letter and falls back to ?", () => {
    expect(getInitial(" gym")).toBe("G");
    expect(getInitial("   ")).toBe("?");
  });
});
