import type { Habit } from "@/features/habits/models";

const toError = (candidate: unknown): Error | null => {
  if (!candidate) {
    return null;
  }

  if (candidate instanceof Error) {
    return candidate;
  }

  return new Error("Unexpected habits error");
};

export const mergeErrors = (...candidates: unknown[]): Error | null => {
  for (const candidate of candidates) {
    const error = toError(candidate);
    if (error) {
      return error;
    }
  }

  return null;
};

/**
 * @returns the picked habit while it still exists, else the first habit, else null
 */
export const resolveSelectedHabitId = (habits: Habit[], pickedId: number | null): number | null => {
  if (pickedId !== null && habits.some((habit) => habit.id === pickedId)) return pickedId;
  return habits[0]?.id ?? null;
};
