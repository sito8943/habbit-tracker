import { useMemo } from "react";
import { useHabitsContext } from "../../providers/Habits";
import { isLogged } from "../../utils/habits";
import type { UseHomeViewResult } from "./types";

export const useHomeView = (): UseHomeViewResult => {
  const { habits, logs, selectedDate } = useHabitsContext();

  const doneCount = useMemo(
    () => habits.filter((habit) => isLogged(logs, habit.id, selectedDate)).length,
    [habits, logs, selectedDate]
  );

  return {
    selectedDate,
    doneCount,
    totalHabits: habits.length,
  };
};
