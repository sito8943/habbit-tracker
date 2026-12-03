import type { Habit } from "../../models";

export type CreateHabitInput = {
  name: string;
  /** `#RRGGBB` */
  color: string;
};

/** Create body of POST /habits/batch (server fields excluded) */
export type HabitCreatePayload = Omit<Habit, "id" | "createdAt" | "updatedAt" | "deletedAt">;

export interface HabitsClientContract {
  /** Live habits (soft-deleted rows are dropped) */
  listHabits: () => Promise<Habit[]>;
  /** @returns the server id of the new habit */
  createHabit: (input: CreateHabitInput) => Promise<number>;
  deleteHabits: (ids: number[]) => Promise<void>;
}
