import { useQuery } from "@tanstack/react-query";
import { useDataScope } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useLogsClient } from "./useLogsClient";
import { filterLogsByRange } from "./utils";

/** Shares the logs cache and filters it by day range on the client */
export const useLogsByRangeQuery = (from: string, to: string) => {
  const scope = useDataScope();
  const client = useLogsClient();

  return useQuery({
    queryKey: queryKeys.logs(scope),
    queryFn: () => client.listLogs(),
    enabled: scope !== undefined,
    select: (logs) => filterLogsByRange(logs, from, to),
  });
};
