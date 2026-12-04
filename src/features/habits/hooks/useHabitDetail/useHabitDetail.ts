import { useCallback, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { AppRoute, RouteParam } from "../../../../shared/utils/routes";
import { useHabitsContext } from "../../providers/Habits";
import { getBestStreak, getLoggedDays, getStreak, today } from "../../utils/habits";
import { createHabitStyle, getStreakLabel } from "../useHabitList";
import { getActionText, SELECTED_HABIT_TEXT } from "../useSelectedHabit";
import { HABIT_DETAIL_TEXT, HABIT_HEAT_WEEKS, WEEKLY_ACTIVITY_WEEKS } from "./constants";
import type { HabitDetailViewModel, UseHabitDetailResult } from "./types";
import { buildHabitHeat, getGoalProgress, getHabitSubtitle, getWeekdayBars } from "./utils";

/** The habit from the route, its history and stats, plus today's action and delete */
export const useHabitDetail = (): UseHabitDetailResult => {
  const params = useParams();
  const habitId = Number(params[RouteParam.HabitId]);
  const navigate = useNavigate();
  const { habits, logs, isLoading, isSyncing, isDeletingHabit, toggleLog, deleteHabit } =
    useHabitsContext();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const found = habits.find((candidate) => candidate.id === habitId);

  const habit = useMemo<HabitDetailViewModel | null>(() => {
    if (!found) return null;
    const todayDate = today();
    const logged = getLoggedDays(logs, found.id);
    const heat = buildHabitHeat(logged, todayDate, HABIT_HEAT_WEEKS);
    const completed = heat.filter((cell) => cell.level > 0).length;
    const streak = getStreak(logs, found.id, todayDate);
    const bestStreak = getBestStreak(logs, found.id);
    const loggedToday = logged.has(todayDate);
    const action = getActionText({
      logged: loggedToday,
      isToday: true,
      streak,
      streakLabel: getStreakLabel(streak),
    });
    return {
      id: found.id,
      name: found.name,
      subtitle: getHabitSubtitle(found),
      style: createHabitStyle(found.color),
      heat,
      completedLabel: HABIT_DETAIL_TEXT.completedDays(completed),
      bars: getWeekdayBars(logged, todayDate, WEEKLY_ACTIVITY_WEEKS),
      streak,
      streakUnit: SELECTED_HABIT_TEXT.days(streak),
      bestStreak,
      goal: getGoalProgress(found.goal, logged.size),
      loggedToday,
      actionLabel: action.label,
      actionHint: action.hint,
    };
  }, [found, logs]);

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
    notFound: !isLoading && !found,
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
