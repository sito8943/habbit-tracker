import { describe, expect, it } from "vitest";
import { CATEGORY_PREFABS } from "./constants";
import type { Category } from "./types";
import { displayName, keepPrefabKey, suggestions } from "./utils";

const category = (id: number, name: string, extra: Partial<Category> = {}): Category => ({
  id,
  clientId: `c-${id}`,
  name,
  color: "#000000",
  createdAt: "2026-01-01T00:00:00.000000Z",
  updatedAt: "2026-01-01T00:00:00.000000Z",
  ...extra,
});

// Ported from the Android app's CategoryTest and CategoriesUiStateTest
describe("displayName", () => {
  it("shows a suggestion's name in the current language", () => {
    const health = category(1, "Salud", { prefabKey: "health" });
    expect(displayName(health, "en")).toBe("Health");
    expect(displayName(health, "es")).toBe("Salud");
    expect(displayName(health, "ca")).toBe("Salut");
  });

  it("shows the stored name of a plain or unknown category", () => {
    expect(displayName(category(1, "Gym"), "es")).toBe("Gym");
    expect(displayName(category(1, "Gym", { prefabKey: "gone" }), "en")).toBe("Gym");
  });
});

describe("keepPrefabKey", () => {
  it("keeps the key while the name matches the suggestion in either language", () => {
    expect(keepPrefabKey("health", " health ")).toBe("health");
    expect(keepPrefabKey("health", "SALUD")).toBe("health");
    expect(keepPrefabKey("health", "salut")).toBe("health");
  });

  it("drops the key on a rename or when there is none", () => {
    expect(keepPrefabKey("health", "Salud mental")).toBeUndefined();
    expect(keepPrefabKey(undefined, "Salud")).toBeUndefined();
  });
});

describe("suggestions", () => {
  it("hides prefabs already added, in either language and any case", () => {
    const keys = suggestions([category(1, " salud "), category(2, "Work")]).map((p) => p.key);
    expect(keys).not.toContain("health");
    expect(keys).not.toContain("work");
    expect(keys).toHaveLength(CATEGORY_PREFABS.length - 2);
  });

  it("hides prefabs added by key even after the language changed", () => {
    const added = category(1, "Aprendizaje", { prefabKey: "learning" });
    expect(suggestions([added]).map((p) => p.key)).not.toContain("learning");
  });
});
