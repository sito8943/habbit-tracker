import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { parseDate, today } from "@/features/habits/utils/habits";
import { DATE_LABEL_FORMAT } from "./constants";
import type { UseTodayViewResult } from "./types";
import { getGreeting } from "./utils";

export const useTodayView = (): UseTodayViewResult => {
  const { t, i18n } = useTranslation("habits");
  const { habits, selectedDate, selectDate, isLoading } = useHabitsContext();
  const todayDate = today();
  const [newHabitOpen, setNewHabitOpen] = useState(false);

  const backToToday = useCallback(() => {
    selectDate(today());
  }, [selectDate]);

  const openNewHabit = useCallback(() => setNewHabitOpen(true), []);
  const closeNewHabit = useCallback(() => setNewHabitOpen(false), []);

  return {
    greeting: getGreeting(new Date().getHours(), t),
    dateLabel: parseDate(selectedDate).toLocaleDateString(i18n.resolvedLanguage, DATE_LABEL_FORMAT),
    isToday: selectedDate === todayDate,
    backToToday,
    newHabitOpen,
    openNewHabit,
    closeNewHabit,
    isLoading,
    isEmpty: !isLoading && habits.length === 0,
  };
};
