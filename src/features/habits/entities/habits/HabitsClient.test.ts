import { describe, expect, it, vi } from "vitest";
import { ApiValidationError, SyncConflictError } from "@/shared/lib/api";
import { HttpClient } from "@sito/app-core";
import { jsonResponse } from "@/test/http";
import { today } from "@/features/habits/utils/habits";
import { HabitsClient } from "./HabitsClient";
import { parseHabit } from "./utils";
import type { Habit } from "@/features/habits/models";

const DAILY = { kind: "build", frequency: "daily", frequencyValue: 0 } as const;

const habitRow = (id: number, extra: Record<string, unknown> = {}) => ({
  id,
  clientId: `c-${id}`,
  name: `Habit ${id}`,
  color: "#3498db",
  kind: "build",
  frequency: "daily",
  frequencyValue: 0,
  startDate: "2026-01-01",
  createdAt: "2026-01-01T00:00:00.000000Z",
  updatedAt: "2026-01-01T00:00:00.000000Z",
  ...extra,
});

const pageBody = (items: unknown[], page: number, totalPages: number) => ({
  items,
  page,
  size: 2,
  totalItems: 3,
  totalPages,
});

const createClient = (fetchFn: typeof fetch) =>
  new HabitsClient(new HttpClient({ baseUrl: "http://api.test", fetchFn }));

describe("HabitsClient", () => {
  it("fetches every page and drops soft-deleted habits", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(200, pageBody([habitRow(1), habitRow(2)], 0, 2)))
      .mockResolvedValueOnce(
        jsonResponse(
          200,
          pageBody([habitRow(3, { deletedAt: "2026-02-01T00:00:00.000000Z" })], 1, 2)
        )
      );

    const habits = await createClient(fetchFn).listHabits();

    expect(habits.map((habit) => habit.id)).toEqual([1, 2]);
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(String(fetchFn.mock.calls[0][0])).toBe("http://api.test/habits?page=0&size=500");
    expect(String(fetchFn.mock.calls[1][0])).toBe("http://api.test/habits?page=1&size=500");
  });

  it("maps optional fields and keeps them undefined when null", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse(
          200,
          pageBody([habitRow(1, { icon: null, goal: 3, time: "08:30", categoryId: null })], 0, 1)
        )
      );

    const [habit] = await createClient(fetchFn).listHabits();

    expect(habit).toMatchObject({ goal: 3, time: "08:30" });
    expect(habit.icon).toBeUndefined();
    expect(habit.categoryId).toBeUndefined();
  });

  it.each([
    ["a missing field", habitRow(1, { name: undefined })],
    ["an unknown kind", habitRow(1, { kind: "maybe" })],
    ["an unknown frequency", habitRow(1, { frequency: "hourly" })],
    ["a non-numeric id", habitRow(1, { id: "1" })],
  ])("rejects a response with %s", async (_label, row) => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(200, pageBody([row], 0, 1)));

    await expect(createClient(fetchFn).listHabits()).rejects.toBeInstanceOf(ApiValidationError);
  });

  it("rejects a response that is not a page", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [habitRow(1)]));

    await expect(createClient(fetchFn).listHabits()).rejects.toBeInstanceOf(ApiValidationError);
  });

  it("creates a daily build habit starting today and returns its id", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [42]));

    const id = await createClient(fetchFn).createHabit({
      name: "Read",
      color: "#e74c3c",
      ...DAILY,
    });

    expect(id).toBe(42);
    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/habits/batch");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual([
      {
        clientId: expect.stringMatching(/^[0-9a-f-]{36}$/),
        name: "Read",
        color: "#e74c3c",
        kind: "build",
        frequency: "daily",
        frequencyValue: 0,
        startDate: today(),
      },
    ]);
  });

  it("sends frequency, time and goal when creating", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [7]));

    await createClient(fetchFn).createHabit({
      name: "Run",
      color: "#2ecc71",
      kind: "build",
      frequency: "week",
      frequencyValue: 3,
      time: "07:30",
      goal: 100,
    });

    expect(JSON.parse(String(fetchFn.mock.calls[0][1]?.body))[0]).toMatchObject({
      frequency: "week",
      frequencyValue: 3,
      time: "07:30",
      goal: 100,
    });
  });

  it("replaces the row with PATCH /habits/batch, keeping what the dialog does not edit", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [habitRow(5)]));
    const habit: Habit = {
      id: 5,
      clientId: "c-5",
      name: "Old",
      color: "#3498db",
      icon: "book",
      kind: "quit",
      frequency: "daily",
      frequencyValue: 0,
      goal: 10,
      startDate: "2026-01-01",
      time: "08:00",
      categoryId: 3,
      createdAt: "2026-01-01T00:00:00.000000Z",
      updatedAt: "2026-01-01T00:00:00.000000Z",
    };

    await createClient(fetchFn).updateHabit({
      habit,
      baseUpdatedAt: habit.updatedAt,
      fields: {
        name: "New",
        color: "#e74c3c",
        icon: "book",
        kind: "quit",
        frequency: "weekdays",
        frequencyValue: 31,
        categoryId: 3,
      },
    });

    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/habits/batch");
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual([
      {
        id: 5,
        clientId: "c-5",
        name: "New",
        color: "#e74c3c",
        icon: "book",
        kind: "quit",
        frequency: "weekdays",
        frequencyValue: 31,
        startDate: "2026-01-01",
        endDate: null,
        categoryId: 3,
        baseUpdatedAt: "2026-01-01T00:00:00.000000Z",
      },
    ]);
  });

  it("rejects when the server returns no id", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, []));

    await expect(
      createClient(fetchFn).createHabit({ name: "Read", color: "#e74c3c", ...DAILY })
    ).rejects.toThrow();
  });

  it("soft deletes by sending the ids as a DELETE body", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));

    await createClient(fetchFn).deleteHabits([1, 2]);

    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/habits");
    expect(init?.method).toBe("DELETE");
    expect(JSON.parse(String(init?.body))).toEqual([1, 2]);
  });
});

describe("HabitsClient conflicts", () => {
  it("turns a 409 with conflicts into a typed SyncConflictError", async () => {
    const current = habitRow(5, { deletedAt: "2026-02-01T00:00:00.000000Z" });
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(409, { message: "Conflict", conflicts: [current] }));
    const habit = parseHabit(habitRow(5));

    const error = await createClient(fetchFn)
      .updateHabit({
        habit,
        baseUpdatedAt: habit.updatedAt,
        fields: {
          name: "New",
          color: "#e74c3c",
          kind: "build",
          frequency: "daily",
          frequencyValue: 1,
        },
      })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(SyncConflictError);
    expect((error as SyncConflictError).deleted).toBe(true);
    expect((error as SyncConflictError).conflicts).toEqual([current]);
  });
});
