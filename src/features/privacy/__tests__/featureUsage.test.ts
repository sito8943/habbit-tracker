import { describe, expect, it } from "vitest";
import { isValidFeature } from "@sito/feature-usage";
import { FOCUS_HABIT_FEATURES } from "@/shared/lib/featureUsage";

/** App source as text (tests, test helpers, typings and the catalogue itself left out) */
const sources = Object.entries(
  import.meta.glob<string>(
    [
      "/src/**/*.{ts,tsx}",
      "!/src/**/*.test.{ts,tsx}",
      "!/src/test/**",
      "!/src/**/*.d.ts",
      "!/src/shared/lib/featureUsage/**",
    ],
    { query: "?raw", import: "default", eager: true }
  )
);

/** Slugs of every `track("...")` call in the app source, and of every feature literal */
const trackedSlugs = (): Set<string> => {
  const slugs = new Set<string>();
  for (const [, text] of sources) {
    for (const match of text.matchAll(/track\(\s*"([^"]+)"\s*\)/g)) slugs.add(match[1]);
  }
  return slugs;
};

/** Slugs handed to `track(feature)` through a typed `feature: "..."` field or argument */
const indirectSlugs = (): Set<string> => {
  const slugs = new Set<string>();
  const catalogue = new Set<string>(FOCUS_HABIT_FEATURES);
  for (const [, text] of sources) {
    for (const match of text.matchAll(/"([a-z_]+(?:\.[a-z_]+)+)"/g)) {
      if (catalogue.has(match[1])) slugs.add(match[1]);
    }
  }
  return slugs;
};

describe("focus-habit feature usage catalogue", () => {
  it("lists only valid, unique names the service accepts", () => {
    expect(FOCUS_HABIT_FEATURES.every((feature) => isValidFeature(feature))).toBe(true);
    expect(new Set(FOCUS_HABIT_FEATURES).size).toBe(FOCUS_HABIT_FEATURES.length);
  });

  it("counts actions, never page views", () => {
    expect(FOCUS_HABIT_FEATURES.some((feature) => feature.startsWith("page."))).toBe(false);
  });

  it("only tracks names of the catalogue", () => {
    const catalogue = new Set<string>(FOCUS_HABIT_FEATURES);
    const unknown = [...trackedSlugs()].filter((slug) => !catalogue.has(slug));
    expect(unknown).toEqual([]);
  });

  it("uses every name of the catalogue in the source", () => {
    const used = new Set([...trackedSlugs(), ...indirectSlugs()]);
    const unused = FOCUS_HABIT_FEATURES.filter((feature) => !used.has(feature));
    expect(unused).toEqual([]);
  });
});
