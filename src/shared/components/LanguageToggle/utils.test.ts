import { describe, expect, it } from "vitest";
import { getNextLanguage, toAppLanguage } from "./utils";

describe("toAppLanguage", () => {
  it("keeps the supported languages", () => {
    expect(toAppLanguage("en")).toBe("en");
    expect(toAppLanguage("es")).toBe("es");
    expect(toAppLanguage("ca")).toBe("ca");
  });

  it("maps regional variants to their language", () => {
    expect(toAppLanguage("es-MX")).toBe("es");
    expect(toAppLanguage("en-GB")).toBe("en");
  });

  it("falls back to English", () => {
    expect(toAppLanguage("fr")).toBe("en");
    expect(toAppLanguage(undefined)).toBe("en");
  });
});

describe("getNextLanguage", () => {
  it("cycles between the languages", () => {
    expect(getNextLanguage("en")).toBe("es");
    expect(getNextLanguage("es")).toBe("ca");
    expect(getNextLanguage("ca")).toBe("en");
  });
});
