import { describe, expect, it } from "vitest";
import { categoryLanguage } from "./utils";

describe("categoryLanguage", () => {
  it("matches each shipped language and its regional variants", () => {
    expect(categoryLanguage("es")).toBe("es");
    expect(categoryLanguage("es-CU")).toBe("es");
    expect(categoryLanguage("ca")).toBe("ca");
    expect(categoryLanguage("ca-ES")).toBe("ca");
    expect(categoryLanguage("en-GB")).toBe("en");
  });

  it("falls back to English for any other or missing language", () => {
    expect(categoryLanguage("fr")).toBe("en");
    expect(categoryLanguage(undefined)).toBe("en");
  });
});
