import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
import { isSyncConflictError } from "@/shared/lib/api";
import { queryKeys } from "@/shared/lib/query/queryKeys";
import type { UpdateHabitInput } from "./types";
import { useHabitsClient } from "./useHabitsClient";

export const useUpdateHabitMutation = () => {
  const scope = useDataScope();
  const client = useHabitsClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateHabitInput) => client.updateHabit(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.habits(scope) });
    },
    onError: async (error) => {
      // Changed or deleted on another device: show the server's current row
      if (isSyncConflictError(error)) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.habits(scope) });
      }
    },
  });
};
