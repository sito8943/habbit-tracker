import { beforeEach, describe, expect, it } from "vitest";
import { GuestStore } from "../guest";
import { GuestLogsClient } from "../habitLogs/GuestLogsClient";
import { GuestHabitsClient } from "./GuestHabitsClient";

describe("GuestHabitsClient", () => {
  beforeEach(() => localStorage.clear());

  it("creates habits with new ids and lists them", async () => {
    const client = new GuestHabitsClient(new GuestStore(localStorage));
    const first = await client.createHabit({ name: "Read", color: "#00806a" });
    const second = await client.createHabit({ name: "Run", color: "#041e42" });

    expect(second).toBe(first + 1);
    const habits = await client.listHabits();
    expect(habits.map((habit) => habit.name)).toEqual(["Read", "Run"]);
    expect(habits[0]).toMatchObject({ kind: "build", frequency: "daily" });
  });

  it("deletes a habit together with its logs", async () => {
    const store = new GuestStore(localStorage);
    const habits = new GuestHabitsClient(store);
    const logs = new GuestLogsClient(store);
    const keep = await habits.createHabit({ name: "Keep", color: "#00806a" });
    const drop = await habits.createHabit({ name: "Drop", color: "#00806a" });
    await logs.createLog(keep, "2026-12-01");
    await logs.createLog(drop, "2026-12-01");

    await habits.deleteHabits([drop]);

    expect((await habits.listHabits()).map((habit) => habit.id)).toEqual([keep]);
    expect((await logs.listLogs()).map((log) => log.habitId)).toEqual([keep]);
  });
});
