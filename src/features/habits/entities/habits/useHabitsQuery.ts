import { useQuery } from "@tanstack/react-query";
import { useCurrentUserId } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useHabitsClient } from "./useHabitsClient";

export const useHabitsQuery = () => {
  const userId = useCurrentUserId();
  const client = useHabitsClient();

  return useQuery({
    queryKey: queryKeys.habits(userId),
    queryFn: () => client.listHabits(),
    enabled: userId !== undefined,
  });
};
