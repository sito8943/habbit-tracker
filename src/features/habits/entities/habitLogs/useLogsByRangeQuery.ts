import { useQuery } from "@tanstack/react-query";
import { useCurrentUserId } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useLogsClient } from "./useLogsClient";
import { filterLogsByRange } from "./utils";

/** Shares the logs cache and filters it by day range on the client */
export const useLogsByRangeQuery = (from: string, to: string) => {
  const userId = useCurrentUserId();
  const client = useLogsClient();

  return useQuery({
    queryKey: queryKeys.logs(userId),
    queryFn: () => client.listLogs(),
    enabled: userId !== undefined,
    select: (logs) => filterLogsByRange(logs, from, to),
  });
};
