import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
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
  });
};
