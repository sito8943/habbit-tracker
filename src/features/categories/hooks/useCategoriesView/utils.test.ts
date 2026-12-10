import { describe, expect, it } from "vitest";
import type { Category } from "@/features/categories/models";
import type { Habit } from "@/features/habits/models";
import { buildCategoryItems, countHabitsByCategory } from "./utils";

const category = (id: number, name: string, prefabKey?: string): Category => ({
  id,
  clientId: `c-${id}`,
  name,
  color: "#3498db",
  prefabKey,
  createdAt: "x",
  updatedAt: "x",
});

const habit = (id: number, categoryId?: number): Habit => ({
  id,
  clientId: `h-${id}`,
  name: `Habit ${id}`,
  color: "#3498db",
  kind: "build",
  frequency: "daily",
  frequencyValue: 0,
  startDate: "2026-01-01",
  categoryId,
  createdAt: "x",
  updatedAt: "x",
});

describe("countHabitsByCategory", () => {
  it("counts habits per category and ignores the ones without", () => {
    const counts = countHabitsByCategory([habit(1, 7), habit(2, 7), habit(3, 8), habit(4)]);
    expect(counts.get(7)).toBe(2);
    expect(counts.get(8)).toBe(1);
    expect(counts.size).toBe(2);
  });
});

describe("buildCategoryItems", () => {
  it("names suggestions in the current language and counts their habits", () => {
    const items = buildCategoryItems(
      [category(7, "Salud", "health"), category(8, "Gym")],
      [habit(1, 7)],
      false
    );
    expect(items.map((item) => item.name)).toEqual(["Health", "Gym"]);
    expect(items.map((item) => item.habitCount)).toEqual([1, 0]);
  });
});
