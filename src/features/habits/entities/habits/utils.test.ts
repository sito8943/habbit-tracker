import { describe, expect, it } from "vitest";
import type { Habit } from "../../models";
import { today } from "../../utils/habits";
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

describe("buildCreateHabitPayload", () => {
  it("starts today as a build habit with the chosen frequency, time and goal", () => {
    expect(
      buildCreateHabitPayload(
        {
          name: "Run",
          color: "#e74c3c",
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

describe("buildUpdateHabitPayload", () => {
  it("keeps id, kind, icon, category and start date; takes the edited fields", () => {
    expect(
      buildUpdateHabitPayload({
        habit,
        fields: { name: "Read more", color: "#2ecc71", frequency: "interval", frequencyValue: 3 },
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
      categoryId: 4,
    });
  });
});
