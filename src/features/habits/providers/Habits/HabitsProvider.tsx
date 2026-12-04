import { useCallback, useMemo, useState } from "react";
import {
  useCreateHabitMutation,
  useDeleteHabitMutation,
  useHabitsQuery,
  useLogsQuery,
  useToggleLogMutation,
} from "../../entities";
import { today } from "../../utils/habits";
import type { HabitsContextType, HabitsProviderProps } from "./types";
import { mergeErrors, resolveSelectedHabitId } from "./utils";
import { HabitsContext } from "./useHabitsContext";

export const HabitsProvider = ({ children }: HabitsProviderProps) => {
  const [selectedDate, setSelectedDate] = useState(() => today());
  const [pickedHabitId, setPickedHabitId] = useState<number | null>(null);
  const habitsQuery = useHabitsQuery();
  const logsQuery = useLogsQuery();
  const {
    mutate: createHabit,
    error: createHabitError,
    isPending: isCreatingHabit,
  } = useCreateHabitMutation();
  const {
    mutate: removeHabit,
    error: deleteHabitError,
    isPending: isDeletingHabit,
  } = useDeleteHabitMutation();
  const {
    mutate: toggleHabitLog,
    error: toggleLogError,
    isPending: isTogglingLog,
  } = useToggleLogMutation();

  const addHabit = useCallback(
    (name: string, color: string) => {
      createHabit({ name, color });
    },
    [createHabit]
  );

  const deleteHabit = useCallback(
    (id: number, onDeleted?: () => void) => {
      removeHabit(id, { onSuccess: onDeleted });
    },
    [removeHabit]
  );

  const toggleLog = useCallback(
    (habitId: number, date: string = selectedDate) => {
      toggleHabitLog({ habitId, date });
    },
    [selectedDate, toggleHabitLog]
  );

  const selectDate = useCallback((date: string) => {
    setSelectedDate(date);
  }, []);

  const selectHabit = useCallback((id: number) => {
    setPickedHabitId(id);
  }, []);

  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data]);
  const selectedHabitId = resolveSelectedHabitId(habits, pickedHabitId);

  const error = mergeErrors(
    habitsQuery.error,
    logsQuery.error,
    createHabitError,
    deleteHabitError,
    toggleLogError
  );

  const isLoading = habitsQuery.isLoading || logsQuery.isLoading;
  const isSyncing =
    habitsQuery.isFetching ||
    logsQuery.isFetching ||
    isCreatingHabit ||
    isDeletingHabit ||
    isTogglingLog;

  const contextValue = useMemo<HabitsContextType>(
    () => ({
      habits,
      logs: logsQuery.data ?? [],
      selectedDate,
      selectedHabitId,
      addHabit,
      deleteHabit,
      toggleLog,
      selectDate,
      selectHabit,
      isLoading,
      isSyncing,
      isCreatingHabit,
      isDeletingHabit,
      isTogglingLog,
      error,
    }),
    [
      habits,
      logsQuery.data,
      selectedDate,
      selectedHabitId,
      addHabit,
      deleteHabit,
      toggleLog,
      selectDate,
      selectHabit,
      isLoading,
      isSyncing,
      isCreatingHabit,
      isDeletingHabit,
      isTogglingLog,
      error,
    ]
  );

  return <HabitsContext.Provider value={contextValue}>{children}</HabitsContext.Provider>;
};
