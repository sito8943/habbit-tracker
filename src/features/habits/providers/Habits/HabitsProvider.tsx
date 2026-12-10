import { useCallback, useMemo, useState } from "react";
import {
  useCreateHabitMutation,
  useDeleteHabitMutation,
  useHabitsQuery,
  useLogsQuery,
  useToggleLogMutation,
  useUpdateHabitMutation,
} from "@/features/habits/entities";
import type { CreateHabitInput, UpdateHabitInput } from "@/features/habits/entities";
import { today } from "@/features/habits/utils/habits";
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
    reset: resetCreateHabit,
  } = useCreateHabitMutation();
  const {
    mutate: editHabit,
    error: updateHabitError,
    isPending: isUpdatingHabit,
    reset: resetUpdateHabit,
  } = useUpdateHabitMutation();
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
    (input: CreateHabitInput, onDone?: () => void) => {
      createHabit(input, { onSuccess: onDone });
    },
    [createHabit]
  );

  const updateHabit = useCallback(
    (input: UpdateHabitInput, onDone?: () => void) => {
      editHabit(input, { onSuccess: onDone });
    },
    [editHabit]
  );

  const clearSaveError = useCallback(() => {
    resetCreateHabit();
    resetUpdateHabit();
  }, [resetCreateHabit, resetUpdateHabit]);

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

  const error = mergeErrors(habitsQuery.error, logsQuery.error, deleteHabitError, toggleLogError);

  const saveError = mergeErrors(createHabitError, updateHabitError);

  const isLoading = habitsQuery.isLoading || logsQuery.isLoading;
  const isSyncing =
    habitsQuery.isFetching ||
    logsQuery.isFetching ||
    isCreatingHabit ||
    isUpdatingHabit ||
    isDeletingHabit ||
    isTogglingLog;

  const contextValue = useMemo<HabitsContextType>(
    () => ({
      habits,
      logs: logsQuery.data ?? [],
      selectedDate,
      selectedHabitId,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleLog,
      selectDate,
      selectHabit,
      isLoading,
      isSyncing,
      isCreatingHabit,
      isUpdatingHabit,
      isDeletingHabit,
      isTogglingLog,
      saveError,
      clearSaveError,
      error,
    }),
    [
      habits,
      logsQuery.data,
      selectedDate,
      selectedHabitId,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleLog,
      selectDate,
      selectHabit,
      isLoading,
      isSyncing,
      isCreatingHabit,
      isUpdatingHabit,
      isDeletingHabit,
      isTogglingLog,
      saveError,
      clearSaveError,
      error,
    ]
  );

  return <HabitsContext.Provider value={contextValue}>{children}</HabitsContext.Provider>;
};
