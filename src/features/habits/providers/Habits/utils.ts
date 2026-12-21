import type { FocusHabitFeature } from "@/shared/lib/featureUsage";
import type { Habit } from "@/features/habits/models";
import { isQuitHabit } from "@/features/habits/utils/habits";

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
export const resolveSelectedHabitId = (
  habits: Habit[] | undefined,
  pickedId: number | null
): number | null => {
  if (!habits) return null;
  if (pickedId !== null && habits.some((habit) => habit.id === pickedId)) return pickedId;
  return habits[0]?.id ?? null;
};

/**
 * @param logId - what the toggle returned: the new log id (day marked) or null (day unmarked)
 * @param habit - the toggled habit, when it is known
 * @returns the feature to count: mark done, a relapse (quit habit marked) or unmark
 */
export const getToggleFeature = (
  logId: number | null,
  habit: Pick<Habit, "kind"> | undefined
): FocusHabitFeature => {
  if (logId === null) return "habit.unmark";
  return habit && isQuitHabit(habit) ? "habit.log_relapse" : "habit.mark_done";
};
