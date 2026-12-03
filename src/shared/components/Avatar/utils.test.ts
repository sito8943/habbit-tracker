import { describe, expect, it } from "vitest";
import { getInitials } from "./utils";

describe("getInitials", () => {
  it("takes up to two initials from a name or an email", () => {
    expect(getInitials("Ana Pérez")).toBe("AP");
    expect(getInitials("tester@example.com")).toBe("T");
    expect(getInitials("john.doe@example.com")).toBe("JD");
    expect(getInitials("")).toBe("");
  });
});
