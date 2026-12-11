import { useCallback } from "react";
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

  const backToToday = useCallback(() => {
    selectDate(today());
  }, [selectDate]);

  return {
    greeting: getGreeting(new Date().getHours(), t),
    dateLabel: parseDate(selectedDate).toLocaleDateString(i18n.resolvedLanguage, DATE_LABEL_FORMAT),
    isToday: selectedDate === todayDate,
    backToToday,
    isLoading,
    isEmpty: !isLoading && habits.length === 0,
  };
};
