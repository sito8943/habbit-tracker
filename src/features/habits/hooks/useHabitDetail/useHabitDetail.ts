import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { findCategoryChip } from "@/features/categories/models";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { categoryLanguage } from "@/features/categories/utils";
import { AppRoute, RouteParam } from "@/shared/utils/routes";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { getLoggedDays, isQuitHabit, today } from "@/features/habits/utils/habits";
import { createHabitSchedule } from "@/features/habits/utils/schedule";
import { createHabitStyle } from "@/features/habits/hooks/useHabitList";
import { getActionText } from "@/features/habits/hooks/useSelectedHabit";
import { HABIT_HEAT_WEEKS, WEEKLY_ACTIVITY_WEEKS } from "./constants";
import type { HabitDetailViewModel, UseHabitDetailResult } from "./types";
import {
  buildHabitHeat,
  formatMediumDate,
  getGoalProgress,
  getHabitSubtitle,
  getNextDueLabel,
  getPeriodProgress,
  getWeekdayBars,
} from "./utils";

/** The habit from the route, its history and stats, plus today's action and delete */
export const useHabitDetail = (): UseHabitDetailResult => {
  const { t, i18n } = useTranslation("habits");
  const { categories } = useCategoriesContext();
  const language = categoryLanguage(i18n.resolvedLanguage);
  const params = useParams();
  const habitId = Number(params[RouteParam.HabitId]);
  const navigate = useNavigate();
  const { weekStart } = useWeekStart();
  const {
    habits,
    logs,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    isSyncing,
    isDeletingHabit,
    toggleLog,
    deleteHabit,
  } = useHabitsContext();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const found = habits?.find((candidate) => candidate.id === habitId);

  const habit = useMemo<HabitDetailViewModel | null>(() => {
    if (!found) return null;
    const todayDate = today();
    const logged = getLoggedDays(logs ?? [], found.id);
    const schedule = createHabitSchedule(found, logged, weekStart);
    const isQuit = isQuitHabit(found);
    // Build: days done. Quit: days without a relapse since the start
    const heat = buildHabitHeat(schedule.isDone, todayDate, HABIT_HEAT_WEEKS, weekStart);
    const completed = heat.filter((cell) => cell.level > 0).length;
    const { current: streak, best: bestStreak, unit } = schedule.streak(todayDate);
    const loggedToday = logged.has(todayDate);
    const action = getActionText({ logged: loggedToday, isToday: true, isQuit }, t);
    const locale = i18n.resolvedLanguage ?? "en";
    const nextDue = schedule.nextDue(todayDate);
    const isEnded = schedule.isEnded(todayDate);
    return {
      id: found.id,
      name: found.name,
      icon: found.icon,
      isQuit,
      subtitle: getHabitSubtitle(found, t),
      style: createHabitStyle(found.color),
      category: findCategoryChip(categories, found.categoryId, language) ?? null,
      heat,
      completedLabel: t(isQuit ? "detail.cleanDays" : "detail.completedDays", { count: completed }),
      bars: getWeekdayBars(logged, todayDate, WEEKLY_ACTIVITY_WEEKS, t),
      streak,
      streakLabel: t(isQuit ? "detail.cleanStreak" : "detail.streak"),
      streakUnit: t(`units.${unit}`, { count: streak }),
      bestStreak,
      nextDue: nextDue ? getNextDueLabel(nextDue, todayDate, found.time, t, locale) : null,
      ending: schedule.end
        ? {
            label: t(isEnded ? "detail.ended" : "detail.endDate"),
            date: formatMediumDate(schedule.end, locale),
            isEnded,
          }
        : null,
      period: isEnded ? null : getPeriodProgress(schedule.periodProgress(todayDate), t),
      goal: getGoalProgress(found.goal, schedule.goalProgress(todayDate)),
      loggedToday,
      actionLabel: action,
    };
  }, [found, logs, t, i18n.resolvedLanguage, categories, language, weekStart]);

  const onToggleToday = useCallback(() => {
    if (found) toggleLog(found.id, today());
  }, [found, toggleLog]);

  const openEdit = useCallback(() => setEditOpen(true), []);
  const closeEdit = useCallback(() => setEditOpen(false), []);

  const askDelete = useCallback(() => setConfirmOpen(true), []);
  const cancelDelete = useCallback(() => setConfirmOpen(false), []);

  const confirmDelete = useCallback(() => {
    if (!found) return;
    deleteHabit(found.id, () => navigate(AppRoute.Home, { replace: true }));
  }, [deleteHabit, found, navigate]);

  return {
    habit,
    source: found,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    // Only a loaded answer can say the habit does not exist, not a failed or pending one
    notFound: habits !== undefined && !found,
    isSyncing,
    isDeletingHabit,
    confirmOpen,
    editOpen,
    openEdit,
    closeEdit,
    onToggleToday,
    askDelete,
    cancelDelete,
    confirmDelete,
  };
};
