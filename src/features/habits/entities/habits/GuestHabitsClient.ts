import type { Habit } from "@/features/habits/models";
import type { GuestStore } from "@/features/habits/entities/guest";
import type { CreateHabitInput, HabitsClientContract, UpdateHabitInput } from "./types";
import { buildCreateHabitPayload, buildUpdateHabitPayload } from "./utils";

/**
 * Habits for guest mode, kept in browser storage instead of servers/habits
 */
export class GuestHabitsClient implements HabitsClientContract {
  private readonly store: GuestStore;

  constructor(store: GuestStore) {
    this.store = store;
  }

  listHabits(): Promise<Habit[]> {
    return Promise.resolve(this.store.read().habits);
  }

  createHabit(input: CreateHabitInput): Promise<number> {
    const id = this.store.update((data) => {
      const now = new Date().toISOString();
      const habit: Habit = {
        ...buildCreateHabitPayload(input, crypto.randomUUID()),
        id: data.nextId,
        createdAt: now,
        updatedAt: now,
      };
      return {
        data: { ...data, habits: [...data.habits, habit], nextId: data.nextId + 1 },
        result: habit.id,
      };
    });
    return Promise.resolve(id);
  }

  updateHabit(input: UpdateHabitInput): Promise<void> {
    const payload = buildUpdateHabitPayload(input);
    this.store.update((data) => ({
      data: {
        ...data,
        habits: data.habits.map((habit) =>
          habit.id === payload.id
            ? {
                ...habit,
                ...payload,
                categoryId: payload.categoryId ?? undefined,
                icon: payload.icon ?? undefined,
                updatedAt: new Date().toISOString(),
              }
            : habit
        ),
      },
      result: undefined,
    }));
    return Promise.resolve();
  }

  deleteHabits(ids: number[]): Promise<void> {
    const removed = new Set(ids);
    // No server to keep history for: the habit's logs go with it
    this.store.update((data) => ({
      data: {
        ...data,
        habits: data.habits.filter((habit) => !removed.has(habit.id)),
        logs: data.logs.filter((log) => !removed.has(log.habitId)),
      },
      result: undefined,
    }));
    return Promise.resolve();
  }
}
