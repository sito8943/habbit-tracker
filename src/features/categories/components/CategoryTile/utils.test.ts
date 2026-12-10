import { describe, expect, it } from "vitest";
import { getInitial } from "./utils";

describe("getInitial", () => {
  it("uppercases the first letter and falls back to ?", () => {
    expect(getInitial(" gym")).toBe("G");
    expect(getInitial("   ")).toBe("?");
  });
});
