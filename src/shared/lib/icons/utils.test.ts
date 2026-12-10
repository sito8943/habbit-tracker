import { faBookOpen } from "@fortawesome/free-solid-svg-icons";
import { describe, expect, it } from "vitest";
import { FA_ICONS } from "./constants";
import { foldText, getFaIcon, searchFaIcons } from "./utils";

describe("getFaIcon", () => {
  it("returns the definition of a catalog name", () => {
    expect(getFaIcon("book-open")).toBe(faBookOpen);
  });

  it("is undefined for an unknown, empty or missing name", () => {
    expect(getFaIcon("rocket-launch-9000")).toBeUndefined();
    expect(getFaIcon("")).toBeUndefined();
    expect(getFaIcon(null)).toBeUndefined();
    expect(getFaIcon(undefined)).toBeUndefined();
  });
});

describe("catalog", () => {
  it("has unique names, the Android suggestions first and every category icon", () => {
    const names = FA_ICONS.map((entry) => entry.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.slice(0, 3)).toEqual(["droplet", "book-open", "person-running"]);
    for (const name of [
      "heart-pulse",
      "dumbbell",
      "brain",
      "book",
      "briefcase",
      "house",
      "users",
    ]) {
      expect(names).toContain(name);
    }
  });
});

describe("searchFaIcons", () => {
  const names = (query: string) => searchFaIcons(query).map((entry) => entry.name);

  it("returns the whole catalog for a blank query", () => {
    expect(searchFaIcons("  ")).toBe(FA_ICONS);
  });

  it("matches names and English terms", () => {
    expect(names("run")).toContain("person-running");
    expect(names("water")).toContain("glass-water");
  });

  it("matches Spanish terms ignoring case and accents", () => {
    expect(names("LECTURA")).toContain("book-open");
    expect(names("bañera")).toContain("bath");
    expect(names("banera")).toContain("bath");
    expect(names("Corazón")).toContain("heart");
  });

  it("needs every word and puts name matches first", () => {
    expect(names("book open")).toContain("book-open");
    expect(names("book zzzz")).toEqual([]);
    for (const query of ["book", "heart", "pen", "sun"]) {
      const found = names(query);
      const firstOther = found.findIndex((name) => !name.startsWith(query));
      const lastNamed = found.filter((name) => name.startsWith(query)).length - 1;
      expect(found.length).toBeGreaterThan(0);
      expect(firstOther === -1 || lastNamed < firstOther).toBe(true);
    }
  });
});

describe("foldText", () => {
  it("lowers case and drops accents", () => {
    expect(foldText("Corazón")).toBe("corazon");
  });
});
