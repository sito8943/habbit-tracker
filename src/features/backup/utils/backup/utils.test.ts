import { describe, expect, it } from "vitest";
import type { Category } from "@/features/categories/models";
import { HabitFrequency, HabitKind, type Habit, type LogEntry } from "@/features/habits/models";
import { backupFileName, buildBackup, parseBackup, serializeBackup } from "./utils";

const STAMP = "2026-01-01T00:00:00.000Z";

const category: Category = {
  id: 1,
  clientId: "c-1",
  name: "Health",
  color: "#e74c3c",
  prefabKey: "health",
  createdAt: STAMP,
  updatedAt: STAMP,
};

const habit: Habit = {
  id: 10,
  clientId: "h-10",
  name: "Run",
  color: "#112233",
  kind: HabitKind.Build,
  frequency: HabitFrequency.Daily,
  frequencyValue: 1,
  startDate: "2026-01-01",
  categoryId: 1,
  createdAt: STAMP,
  updatedAt: STAMP,
};

const log: LogEntry = {
  id: 100,
  clientId: "l-100",
  habitId: 10,
  logDate: "2026-01-02",
  createdAt: STAMP,
  updatedAt: STAMP,
};

const valid = () =>
  JSON.parse(
    serializeBackup(buildBackup({ categories: [category], habits: [habit], logs: [log] }))
  ) as Record<string, unknown>;

const refuse = (file: unknown) => parseBackup(JSON.stringify(file));

describe("backupFileName", () => {
  it("uses the local day", () => {
    expect(backupFileName(new Date(2026, 2, 5, 23, 59))).toBe("focus-habit-2026-03-05.json");
  });
});

describe("buildBackup", () => {
  it("wraps live rows in the envelope without server timestamps", () => {
    const file = buildBackup(
      { categories: [category], habits: [habit], logs: [log] },
      new Date("2026-02-03T04:05:06.000Z")
    );

    expect(file).toMatchObject({
      app: "focus-habit",
      version: 1,
      exportedAt: "2026-02-03T04:05:06.000Z",
    });
    expect(file.habits).toEqual([expect.not.objectContaining({ createdAt: expect.anything() })]);
    expect(file.habits[0]).toMatchObject({ id: 10, name: "Run", categoryId: 1 });
    expect(file.logs).toEqual([{ id: 100, clientId: "l-100", habitId: 10, logDate: "2026-01-02" }]);
    expect(file.categories[0]).toMatchObject({ clientId: "c-1", prefabKey: "health" });
  });

  it("drops deleted rows, their logs and dangling categories", () => {
    const deleted = { ...habit, id: 11, clientId: "h-11", deletedAt: STAMP };
    const file = buildBackup({
      categories: [{ ...category, deletedAt: STAMP }],
      habits: [habit, deleted],
      logs: [log, { ...log, id: 101, clientId: "l-101", habitId: 11 }],
    });

    expect(file.categories).toEqual([]);
    expect(file.habits.map((h) => h.id)).toEqual([10]);
    expect(file.habits[0].categoryId).toBeUndefined();
    expect(file.logs.map((l) => l.id)).toEqual([100]);
  });
});

describe("parseBackup", () => {
  it("accepts what buildBackup wrote", () => {
    const result = parseBackup(
      serializeBackup(buildBackup({ categories: [category], habits: [habit], logs: [log] }))
    );

    expect(result).toEqual({
      ok: true,
      data: {
        categories: [expect.objectContaining({ id: 1, name: "Health" })],
        habits: [expect.objectContaining({ id: 10, categoryId: 1, kind: "build" })],
        logs: [{ id: 100, clientId: "l-100", habitId: 10, logDate: "2026-01-02" }],
      },
    });
  });

  it("refuses text that is not JSON", () => {
    expect(parseBackup("{nope")).toEqual({ ok: false, error: { code: "notJson" } });
  });

  it("refuses other JSON and other apps", () => {
    expect(parseBackup("[]")).toEqual({ ok: false, error: { code: "notBackup" } });
    expect(refuse({ ...valid(), app: "other" })).toEqual({
      ok: false,
      error: { code: "notBackup" },
    });
  });

  it("refuses another version", () => {
    expect(refuse({ ...valid(), version: 2 })).toEqual({
      ok: false,
      error: { code: "version", detail: "2" },
    });
  });

  it.each([
    ["a missing list", (f: Record<string, unknown>) => delete f.logs, "logs"],
    [
      "a bad habit kind",
      (f: Record<string, unknown>) =>
        (((f.habits as object[])[0] as Record<string, unknown>).kind = "x"),
      "habits[0]",
    ],
    [
      "a bad color",
      (f: Record<string, unknown>) =>
        (((f.habits as object[])[0] as Record<string, unknown>).color = "red"),
      "color",
    ],
    [
      "an empty name",
      (f: Record<string, unknown>) =>
        (((f.habits as object[])[0] as Record<string, unknown>).name = " "),
      "name",
    ],
    [
      "a bad date",
      (f: Record<string, unknown>) =>
        (((f.logs as object[])[0] as Record<string, unknown>).logDate = "02/01/2026"),
      "logDate",
    ],
    [
      "an end before the start",
      (f: Record<string, unknown>) =>
        (((f.habits as object[])[0] as Record<string, unknown>).endDate = "2025-12-31"),
      "endDate",
    ],
    [
      "a log of an unknown habit",
      (f: Record<string, unknown>) =>
        (((f.logs as object[])[0] as Record<string, unknown>).habitId = 99),
      "habitId",
    ],
    [
      "a habit of an unknown category",
      (f: Record<string, unknown>) =>
        (((f.habits as object[])[0] as Record<string, unknown>).categoryId = 99),
      "categoryId",
    ],
    [
      "a repeated clientId",
      (f: Record<string, unknown>) =>
        (f.habits as object[]).push({ ...(f.habits as object[])[0], id: 11 }),
      "clientId",
    ],
  ])("refuses %s", (_name, damage, detail) => {
    const file = valid();
    damage(file);

    const result = refuse(file);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("shape");
      expect(result.error.detail).toContain(detail);
    }
  });
});
