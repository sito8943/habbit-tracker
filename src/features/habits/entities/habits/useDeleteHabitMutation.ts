import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUserId } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useHabitsClient } from "./useHabitsClient";

/** Deleting a habit also soft-deletes its logs on the server */
export const useDeleteHabitMutation = () => {
  const userId = useCurrentUserId();
  const client = useHabitsClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (habitId: number) => client.deleteHabits([habitId]),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.habits(userId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.logs(userId) }),
      ]);
    },
  });
};
