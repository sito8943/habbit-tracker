import { useMemo } from "react";
import { useApiManager } from "../../../../shared/providers/Api";
import { LogsClient } from "./LogsClient";

export const useLogsClient = (): LogsClient => {
  const { http } = useApiManager();
  return useMemo(() => new LogsClient(http), [http]);
};
