import { useCallback, useState } from "react";
import { useHabitsContext } from "../../providers/Habits";
import { parseDate, today } from "../../utils/habits";
import { DATE_LABEL_FORMAT } from "./constants";
import type { UseTodayViewResult } from "./types";
import { getGreeting } from "./utils";

export const useTodayView = (): UseTodayViewResult => {
  const { habits, selectedDate, selectDate, isLoading } = useHabitsContext();
  const todayDate = today();
  const [newHabitOpen, setNewHabitOpen] = useState(false);

  const backToToday = useCallback(() => {
    selectDate(today());
  }, [selectDate]);

  const openNewHabit = useCallback(() => setNewHabitOpen(true), []);
  const closeNewHabit = useCallback(() => setNewHabitOpen(false), []);

  return {
    greeting: getGreeting(new Date().getHours()),
    dateLabel: parseDate(selectedDate).toLocaleDateString(undefined, DATE_LABEL_FORMAT),
    isToday: selectedDate === todayDate,
    backToToday,
    newHabitOpen,
    openNewHabit,
    closeNewHabit,
    isLoading,
    isEmpty: !isLoading && habits.length === 0,
  };
};
