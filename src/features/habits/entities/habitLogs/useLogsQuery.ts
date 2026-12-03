import { useQuery } from "@tanstack/react-query";
import { useDataScope } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useLogsClient } from "./useLogsClient";

export const useLogsQuery = () => {
  const scope = useDataScope();
  const client = useLogsClient();

  return useQuery({
    queryKey: queryKeys.logs(scope),
    queryFn: () => client.listLogs(),
    enabled: scope !== undefined,
  });
};
