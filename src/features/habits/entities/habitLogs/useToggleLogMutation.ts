import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
import { queryKeys } from "@/shared/lib/query/queryKeys";
import type { LogEntry } from "@/features/habits/models";
import type { ToggleLogInput } from "./types";
import { useLogsClient } from "./useLogsClient";
import { findLogId } from "./utils";

/** Marks a day as done (POST) or unmarks it (DELETE of the cached log id) */
export const useToggleLogMutation = () => {
  const scope = useDataScope();
  const client = useLogsClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ habitId, date }: Pick<ToggleLogInput, "habitId" | "date">) => {
      const logs = queryClient.getQueryData<LogEntry[]>(queryKeys.logs(scope)) ?? [];
      return client.toggleLog({ habitId, date, existingLogId: findLogId(logs, habitId, date) });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.logs(scope) });
    },
  });
};
