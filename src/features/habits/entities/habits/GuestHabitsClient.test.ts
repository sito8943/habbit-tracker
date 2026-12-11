import { beforeEach, describe, expect, it } from "vitest";
import { GuestStore } from "@/features/habits/entities/guest";
import { GuestLogsClient } from "@/features/habits/entities/habitLogs/GuestLogsClient";
import { GuestHabitsClient } from "./GuestHabitsClient";

const DAILY = { kind: "build", frequency: "daily", frequencyValue: 0 } as const;

describe("GuestHabitsClient", () => {
  beforeEach(() => localStorage.clear());

  it("creates habits with new ids and lists them", async () => {
    const client = new GuestHabitsClient(new GuestStore(localStorage));
    const first = await client.createHabit({ name: "Read", color: "#00806a", ...DAILY });
    const second = await client.createHabit({ name: "Run", color: "#041e42", ...DAILY });

    expect(second).toBe(first + 1);
    const habits = await client.listHabits();
    expect(habits.map((habit) => habit.name)).toEqual(["Read", "Run"]);
    expect(habits[0]).toMatchObject({ kind: "build", frequency: "daily" });
  });

  it("deletes a habit together with its logs", async () => {
    const store = new GuestStore(localStorage);
    const habits = new GuestHabitsClient(store);
    const logs = new GuestLogsClient(store);
    const keep = await habits.createHabit({ name: "Keep", color: "#00806a", ...DAILY });
    const drop = await habits.createHabit({ name: "Drop", color: "#00806a", ...DAILY });
    await logs.createLog(keep, "2026-12-01");
    await logs.createLog(drop, "2026-12-01");

    await habits.deleteHabits([drop]);

    expect((await habits.listHabits()).map((habit) => habit.id)).toEqual([keep]);
    expect((await logs.listLogs()).map((log) => log.habitId)).toEqual([keep]);
  });

  it("updates a habit in place and clears a removed time and goal", async () => {
    const client = new GuestHabitsClient(new GuestStore(localStorage));
    const id = await client.createHabit({
      name: "Read",
      color: "#00806a",
      kind: "build",
      frequency: "week",
      frequencyValue: 3,
      time: "08:00",
      goal: 20,
    });
    const [habit] = await client.listHabits();

    await client.updateHabit({
      habit,
      baseUpdatedAt: habit.updatedAt,
      fields: {
        name: "Read more",
        color: "#e74c3c",
        kind: "build",
        frequency: "weekdays",
        frequencyValue: 5,
      },
    });

    const [updated] = await client.listHabits();
    expect(updated).toMatchObject({
      id,
      clientId: habit.clientId,
      name: "Read more",
      color: "#e74c3c",
      frequency: "weekdays",
      frequencyValue: 5,
      startDate: habit.startDate,
      createdAt: habit.createdAt,
    });
    expect(updated.time).toBeUndefined();
    expect(updated.goal).toBeUndefined();
  });
});
