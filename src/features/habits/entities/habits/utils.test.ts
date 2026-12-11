import { describe, expect, it } from "vitest";
import type { Habit } from "@/features/habits/models";
import { today } from "@/features/habits/utils/habits";
import { buildCreateHabitPayload, buildUpdateHabitPayload } from "./utils";

const habit: Habit = {
  id: 9,
  clientId: "c-9",
  name: "Read",
  color: "#3498db",
  icon: "book",
  kind: "quit",
  frequency: "daily",
  frequencyValue: 0,
  goal: 5,
  startDate: "2026-02-02",
  time: "09:00",
  categoryId: 4,
  createdAt: "2026-02-02T00:00:00.000000Z",
  updatedAt: "2026-02-02T00:00:00.000000Z",
};

describe("buildCreateHabitPayload category", () => {
  const base = {
    name: "Run",
    color: "#e74c3c",
    kind: "build",
    frequency: "daily",
    frequencyValue: 1,
  } as const;

  it("sends the category when picked and leaves it out when none", () => {
    expect(buildCreateHabitPayload({ ...base, categoryId: 3 }, "id").categoryId).toBe(3);
    expect(JSON.parse(JSON.stringify(buildCreateHabitPayload(base, "id")))).not.toHaveProperty(
      "categoryId"
    );
  });
});

describe("buildCreateHabitPayload", () => {
  it("starts today with the chosen kind, frequency, time and goal", () => {
    expect(
      buildCreateHabitPayload(
        {
          name: "Run",
          color: "#e74c3c",
          kind: "build",
          frequency: "month",
          frequencyValue: 10,
          time: "06:00",
          goal: 12,
        },
        "uuid"
      )
    ).toEqual({
      clientId: "uuid",
      name: "Run",
      color: "#e74c3c",
      kind: "build",
      frequency: "month",
      frequencyValue: 10,
      time: "06:00",
      goal: 12,
      startDate: today(),
    });
  });
});

describe("buildCreateHabitPayload kind", () => {
  it("sends a quit habit as daily with its kind", () => {
    const payload = buildCreateHabitPayload(
      { name: "Smoking", color: "#e74c3c", kind: "quit", frequency: "daily", frequencyValue: 1 },
      "id"
    );
    expect(payload).toMatchObject({ kind: "quit", frequency: "daily", frequencyValue: 1 });
  });
});

describe("buildUpdateHabitPayload", () => {
  it("lets the kind change when editing (like mobile)", () => {
    const payload = buildUpdateHabitPayload({
      habit,
      baseUpdatedAt: habit.updatedAt,
      fields: {
        name: "Read",
        color: "#3498db",
        kind: "build",
        frequency: "daily",
        frequencyValue: 1,
      },
    });
    expect(payload.kind).toBe("build");
  });

  it("keeps fields it does not know and sends null to clear the end date", () => {
    const unknown = { ...habit, endDate: "2026-09-01", futureField: 7 } as Habit;
    const payload = buildUpdateHabitPayload({
      habit: unknown,
      baseUpdatedAt: unknown.updatedAt,
      fields: {
        name: "Read",
        color: "#3498db",
        kind: "quit",
        frequency: "daily",
        frequencyValue: 0,
      },
    });
    expect(payload).toMatchObject({ futureField: 7, endDate: null });
    expect(payload).not.toHaveProperty("createdAt");
  });

  it("keeps id, icon and start date; takes the edited fields, kind and category", () => {
    expect(
      buildUpdateHabitPayload({
        habit,
        baseUpdatedAt: habit.updatedAt,
        fields: {
          name: "Read more",
          color: "#2ecc71",
          icon: "book",
          kind: "quit",
          frequency: "interval",
          frequencyValue: 3,
          categoryId: 7,
        },
      })
    ).toEqual({
      id: 9,
      clientId: "c-9",
      name: "Read more",
      color: "#2ecc71",
      icon: "book",
      kind: "quit",
      frequency: "interval",
      frequencyValue: 3,
      goal: undefined,
      startDate: "2026-02-02",
      time: undefined,
      endDate: null,
      categoryId: 7,
      baseUpdatedAt: habit.updatedAt,
    });
  });

  it("sends icon null to clear the icon (PATCH replaces the row)", () => {
    const payload = buildUpdateHabitPayload({
      habit,
      baseUpdatedAt: habit.updatedAt,
      fields: {
        name: "Read",
        color: "#3498db",
        kind: "quit",
        frequency: "daily",
        frequencyValue: 1,
      },
    });
    expect(payload.icon).toBeNull();
  });

  it("sends categoryId null to clear the category (PATCH replaces the row)", () => {
    const payload = buildUpdateHabitPayload({
      habit,
      baseUpdatedAt: habit.updatedAt,
      fields: {
        name: "Read",
        color: "#3498db",
        kind: "quit",
        frequency: "daily",
        frequencyValue: 1,
      },
    });
    expect(payload.categoryId).toBeNull();
    expect(JSON.parse(JSON.stringify(payload))).toHaveProperty("categoryId", null);
  });
});
