import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { TOAST_COLORS, useToast } from "@sito/ui";
import {
  useCreateHabitMutation,
  useDeleteHabitMutation,
  useHabitsQuery,
  useLogsQuery,
  useToggleLogMutation,
  useUpdateHabitMutation,
} from "@/features/habits/entities";
import type { CreateHabitInput, UpdateHabitInput } from "@/features/habits/entities";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { getConflictUpdatedAt, isSyncConflictError } from "@/shared/lib/api";
import { today } from "@/features/habits/utils/habits";
import type { HabitsContextType, HabitsProviderProps } from "./types";
import { getToggleFeature, mergeErrors, resolveSelectedHabitId } from "./utils";
import { HabitsContext } from "./useHabitsContext";

export const HabitsProvider = ({ children }: HabitsProviderProps) => {
  const { t } = useTranslation("habits");
  const toast = useToast();
  const track = useTrackFeature();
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
    toggle: toggleHabitLog,
    error: toggleLogError,
    isPending: isTogglingLog,
  } = useToggleLogMutation();

  const habits = useMemo(() => habitsQuery.data ?? [], [habitsQuery.data]);

  const addHabit = useCallback(
    (input: CreateHabitInput, onDone?: () => void) => {
      createHabit(input, {
        onSuccess: () => {
          track("habit.create");
          onDone?.();
        },
      });
    },
    [createHabit, track]
  );

  const updateHabit = useCallback(
    (input: UpdateHabitInput, onDone?: () => void, onConflict?: (updatedAt: string) => void) => {
      editHabit(input, {
        onSuccess: () => {
          track("habit.update");
          onDone?.();
        },
        onError: (error) => {
          if (!isSyncConflictError(error)) return;
          // The dialog stays open to review a change; a habit deleted elsewhere is gone, so close
          toast({
            message: t(error.deleted ? "conflict.deleted" : "conflict.changed"),
            color: TOAST_COLORS.WARNING,
          });
          if (error.deleted) {
            onDone?.();
            return;
          }
          const current = getConflictUpdatedAt(error, input.habit.id);
          if (current) onConflict?.(current);
        },
      });
    },
    [editHabit, t, toast, track]
  );

  const clearSaveError = useCallback(() => {
    resetCreateHabit();
    resetUpdateHabit();
  }, [resetCreateHabit, resetUpdateHabit]);

  const deleteHabit = useCallback(
    (id: number, onDeleted?: () => void) => {
      removeHabit(id, {
        onSuccess: () => {
          track("habit.delete");
          onDeleted?.();
        },
      });
    },
    [removeHabit, track]
  );

  const toggleLog = useCallback(
    (habitId: number, date: string = selectedDate) => {
      // One promise per click (mutate callbacks only fire for the latest call); a failure is
      // rolled back and shown from the mutation error
      toggleHabitLog({ habitId, date }).then(
        (logId) => {
          if (logId === undefined) return;
          track(
            getToggleFeature(
              logId,
              habits.find((habit) => habit.id === habitId)
            )
          );
        },
        () => {}
      );
    },
    [selectedDate, toggleHabitLog, habits, track]
  );

  const selectDate = useCallback((date: string) => {
    setSelectedDate(date);
  }, []);

  // Focusing and clicking a row both pick it: count a pick of another habit once
  const lastPickedId = useRef<number | null>(null);
  const selectHabit = useCallback(
    (id: number) => {
      if (lastPickedId.current !== id) track("habit.select");
      lastPickedId.current = id;
      setPickedHabitId(id);
    },
    [track]
  );

  const selectedHabitId = resolveSelectedHabitId(habits, pickedHabitId);

  const error = mergeErrors(habitsQuery.error, logsQuery.error, deleteHabitError, toggleLogError);

  // Conflicts are told with a toast, not as a dialog error
  const saveError = mergeErrors(
    createHabitError,
    isSyncConflictError(updateHabitError) ? null : updateHabitError
  );

  const isLoading = habitsQuery.isLoading || logsQuery.isLoading;
  // Log toggles are optimistic, so saving or refetching logs never locks the checks
  const isSyncing = habitsQuery.isFetching || isCreatingHabit || isUpdatingHabit || isDeletingHabit;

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
