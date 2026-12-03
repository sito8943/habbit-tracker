import { useQuery } from "@tanstack/react-query";
import { useCurrentUserId } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import { useLogsClient } from "./useLogsClient";

export const useLogsQuery = () => {
  const userId = useCurrentUserId();
  const client = useLogsClient();

  return useQuery({
    queryKey: queryKeys.logs(userId),
    queryFn: () => client.listLogs(),
    enabled: userId !== undefined,
  });
};
