import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useHabitsClient } from "./useHabitsClient";

/** Deleting a habit also soft-deletes its logs on the server */
export const useDeleteHabitMutation = () => {
  const scope = useDataScope();
  const client = useHabitsClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (habitId: number) => client.deleteHabits([habitId]),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.habits(scope) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.logs(scope) }),
      ]);
    },
  });
};
