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
  const { toggle: toggleHabitLog, isPending: isTogglingLog } = useToggleLogMutation();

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
        () => {
          // The optimistic check was rolled back; tell the user, who may retry
          toast({ message: t("list.toggleFailed"), color: TOAST_COLORS.ERROR });
        }
      );
    },
    [selectedDate, toggleHabitLog, habits, track, t, toast]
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

  // Habits that never loaded are told by the list itself (`loadError`, with Retry); the rest is a
  // notice above the list. A failed toggle gets a toast (see `toggleLog`)
  const loadError = habitsQuery.data === undefined ? mergeErrors(habitsQuery.error) : null;
  const error = mergeErrors(
    loadError ? null : habitsQuery.error,
    logsQuery.error,
    deleteHabitError
  );
  const hasLoaded = habitsQuery.data !== undefined;
  const retryHabitsQuery = habitsQuery.refetch;
  const retryLogsQuery = logsQuery.refetch;
  const retry = useCallback(() => {
    if (habitsQuery.isError) void retryHabitsQuery();
    if (logsQuery.isError) void retryLogsQuery();
  }, [habitsQuery.isError, logsQuery.isError, retryHabitsQuery, retryLogsQuery]);

  // Conflicts are told with a toast, not as a dialog error
  const saveError = mergeErrors(
    createHabitError,
    isSyncConflictError(updateHabitError) ? null : updateHabitError
  );

  const isLoading = habitsQuery.isLoading || logsQuery.isLoading;
  // Log toggles are optimistic, so saving or refetching logs never locks the checks
  const isSyncing = isCreatingHabit || isUpdatingHabit || isDeletingHabit;
  // Reloading with the old habits on screen: the list fades but stays usable
  const isRefreshing = habitsQuery.isFetching && hasLoaded;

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
      hasLoaded,
      loadError,
      retry,
      isSyncing,
      isRefreshing,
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
      hasLoaded,
      loadError,
      retry,
      isSyncing,
      isRefreshing,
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
