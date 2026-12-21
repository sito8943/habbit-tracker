import { describe, expect, it } from "vitest";
import type { Category } from "@/features/categories/models";
import { buildFormFields, getInitialValues } from "./utils";

const health: Category = {
  id: 1,
  clientId: "c",
  name: "Salud",
  color: "#e74c3c",
  prefabKey: "health",
  createdAt: "x",
  updatedAt: "x",
};

describe("getInitialValues", () => {
  it("is blank with the default color for a new category", () => {
    expect(getInitialValues(undefined, "en")).toEqual({ name: "", color: "#e74c3c" });
  });

  it("shows a suggestion's name in the current language", () => {
    expect(getInitialValues(health, "en").name).toBe("Health");
    expect(getInitialValues(health, "ca").name).toBe("Salut");
    expect(getInitialValues(health, "es").name).toBe("Salud");
  });
});

describe("buildFormFields", () => {
  it("trims the name and rejects blank, too long or badly colored ones", () => {
    expect(buildFormFields({ name: "  Gym ", color: "#112233" })).toMatchObject({ name: "Gym" });
    expect(buildFormFields({ name: "   ", color: "#112233" })).toBeNull();
    expect(buildFormFields({ name: "x".repeat(61), color: "#112233" })).toBeNull();
    expect(buildFormFields({ name: "x".repeat(60), color: "#112233" })).not.toBeNull();
    expect(buildFormFields({ name: "Gym", color: "red" })).toBeNull();
  });
});
