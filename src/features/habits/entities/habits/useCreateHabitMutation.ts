import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUserId } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import type { CreateHabitInput } from "./types";
import { useHabitsClient } from "./useHabitsClient";

export const useCreateHabitMutation = () => {
  const userId = useCurrentUserId();
  const client = useHabitsClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateHabitInput) => client.createHabit(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.habits(userId) });
    },
  });
};
