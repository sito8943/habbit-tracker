import { useQuery } from "@tanstack/react-query";
import { useDataScope } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useHabitsClient } from "./useHabitsClient";

export const useHabitsQuery = () => {
  const scope = useDataScope();
  const client = useHabitsClient();

  return useQuery({
    queryKey: queryKeys.habits(scope),
    queryFn: () => client.listHabits(),
    enabled: scope !== undefined,
  });
};
