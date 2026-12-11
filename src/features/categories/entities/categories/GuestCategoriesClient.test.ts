import { beforeEach, describe, expect, it } from "vitest";
import { GuestStore } from "@/features/habits/entities/guest";
import { GuestHabitsClient } from "@/features/habits/entities/habits/GuestHabitsClient";
import { GuestCategoriesClient } from "./GuestCategoriesClient";

const DAILY = { kind: "build", frequency: "daily", frequencyValue: 0 } as const;

describe("GuestCategoriesClient", () => {
  beforeEach(() => localStorage.clear());

  it("creates categories with new ids and lists them", async () => {
    const client = new GuestCategoriesClient(new GuestStore(localStorage));
    const first = await client.createCategory({ name: "Gym", color: "#e74c3c" });
    const second = await client.createCategory({
      name: "Salud",
      color: "#e74c3c",
      icon: "heart-pulse",
      prefabKey: "health",
    });

    expect(second).toBe(first + 1);
    const categories = await client.listCategories();
    expect(categories.map((category) => category.name)).toEqual(["Gym", "Salud"]);
    expect(categories[1]).toMatchObject({ icon: "heart-pulse", prefabKey: "health" });
  });

  it("updates name and color, keeps the icon and drops a stale prefab key", async () => {
    const client = new GuestCategoriesClient(new GuestStore(localStorage));
    const id = await client.createCategory({
      name: "Salud",
      color: "#e74c3c",
      icon: "heart-pulse",
      prefabKey: "health",
    });
    const [category] = await client.listCategories();

    await client.updateCategory({
      category,
      baseUpdatedAt: category.updatedAt,
      fields: { name: "Salud mental", color: "#9b59b6" },
    });

    const [updated] = await client.listCategories();
    expect(updated).toMatchObject({
      id,
      name: "Salud mental",
      color: "#9b59b6",
      icon: "heart-pulse",
    });
    expect(updated.prefabKey).toBeUndefined();
  });

  it("deleting a category clears it from its habits and keeps the others", async () => {
    const store = new GuestStore(localStorage);
    const categories = new GuestCategoriesClient(store);
    const habits = new GuestHabitsClient(store);
    const keep = await categories.createCategory({ name: "Keep", color: "#e74c3c" });
    const drop = await categories.createCategory({ name: "Drop", color: "#e74c3c" });
    const habitId = await habits.createHabit({ name: "Read", color: "#e74c3c", ...DAILY });
    const otherId = await habits.createHabit({ name: "Run", color: "#e74c3c", ...DAILY });
    store.update((data) => ({
      data: {
        ...data,
        habits: data.habits.map((habit) => ({
          ...habit,
          categoryId: habit.id === habitId ? drop : keep,
        })),
      },
      result: undefined,
    }));

    await categories.deleteCategories([drop]);

    expect((await categories.listCategories()).map((category) => category.id)).toEqual([keep]);
    const all = await habits.listHabits();
    expect(all.find((habit) => habit.id === habitId)?.categoryId).toBeUndefined();
    expect(all.find((habit) => habit.id === otherId)?.categoryId).toBe(keep);
  });
});
