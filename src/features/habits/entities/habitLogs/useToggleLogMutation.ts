import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUserId } from "../../../auth/hooks";
import { queryKeys } from "../../../../shared/lib/query/queryKeys";
import type { LogEntry } from "../../models";
import type { ToggleLogInput } from "./types";
import { useLogsClient } from "./useLogsClient";
import { findLogId } from "./utils";

/** Marks a day as done (POST) or unmarks it (DELETE of the cached log id) */
export const useToggleLogMutation = () => {
  const userId = useCurrentUserId();
  const client = useLogsClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ habitId, date }: Pick<ToggleLogInput, "habitId" | "date">) => {
      const logs = queryClient.getQueryData<LogEntry[]>(queryKeys.logs(userId)) ?? [];
      return client.toggleLog({ habitId, date, existingLogId: findLogId(logs, habitId, date) });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.logs(userId) });
    },
  });
};
