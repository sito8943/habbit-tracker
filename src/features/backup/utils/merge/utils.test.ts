import { describe, expect, it } from "vitest";
import { HabitFrequency, HabitKind } from "@/features/habits/models";
import type { GuestData } from "@/features/habits/entities/guest";
import type { BackupData } from "@/features/backup/models/types";
import { mergeGuestData } from "./utils";

const NOW = "2026-05-05T00:00:00.000Z";
const OLD = "2026-01-01T00:00:00.000Z";

const backup: BackupData = {
  categories: [{ id: 7, clientId: "c-a", name: "Health", color: "#e74c3c" }],
  habits: [
    {
      id: 8,
      clientId: "h-a",
      name: "Run",
      color: "#112233",
      kind: HabitKind.Build,
      frequency: HabitFrequency.Daily,
      frequencyValue: 1,
      startDate: "2026-01-01",
      categoryId: 7,
    },
  ],
  logs: [
    { id: 9, clientId: "l-a", habitId: 8, logDate: "2026-01-02" },
    { id: 10, clientId: "l-b", habitId: 8, logDate: "2026-01-03" },
  ],
};

const empty: GuestData = { categories: [], habits: [], logs: [], nextId: 1 };

describe("mergeGuestData", () => {
  it("adds everything with fresh local ids and keeps the links", () => {
    const next = mergeGuestData(empty, backup, NOW);

    expect(next.categories).toEqual([expect.objectContaining({ id: 1, clientId: "c-a" })]);
    expect(next.habits).toEqual([
      expect.objectContaining({ id: 2, clientId: "h-a", categoryId: 1, createdAt: NOW }),
    ]);
    expect(next.logs.map((l) => [l.id, l.habitId, l.logDate])).toEqual([
      [3, 2, "2026-01-02"],
      [4, 2, "2026-01-03"],
    ]);
    expect(next.nextId).toBe(5);
  });

  it("updates a row with a known clientId in place and keeps the others", () => {
    const current: GuestData = {
      categories: [],
      habits: [
        {
          id: 5,
          clientId: "h-a",
          name: "Old name",
          color: "#000000",
          kind: HabitKind.Quit,
          frequency: HabitFrequency.Daily,
          frequencyValue: 1,
          startDate: "2025-01-01",
          createdAt: OLD,
          updatedAt: OLD,
        },
        {
          id: 6,
          clientId: "h-other",
          name: "Mine",
          color: "#000000",
          kind: HabitKind.Build,
          frequency: HabitFrequency.Daily,
          frequencyValue: 1,
          startDate: "2025-01-01",
          createdAt: OLD,
          updatedAt: OLD,
        },
      ],
      logs: [
        { id: 7, clientId: "x", habitId: 5, logDate: "2026-01-02", createdAt: OLD, updatedAt: OLD },
      ],
      nextId: 8,
    };

    const next = mergeGuestData(current, backup, NOW);

    expect(next.habits).toHaveLength(2);
    expect(next.habits[0]).toMatchObject({
      id: 5,
      name: "Run",
      kind: "build",
      createdAt: OLD,
      updatedAt: NOW,
    });
    expect(next.habits[1].name).toBe("Mine");
    // 2026-01-02 was already marked for that habit: only the new day is added
    expect(next.logs.map((l) => [l.habitId, l.logDate])).toEqual([
      [5, "2026-01-02"],
      [5, "2026-01-03"],
    ]);
  });

  it("does not change its input and is repeatable", () => {
    const once = mergeGuestData(empty, backup, NOW);
    const twice = mergeGuestData(once, backup, NOW);

    expect(empty).toEqual({ categories: [], habits: [], logs: [], nextId: 1 });
    expect(twice.habits).toHaveLength(1);
    expect(twice.logs).toHaveLength(2);
    expect(twice.categories).toHaveLength(1);
  });
});
