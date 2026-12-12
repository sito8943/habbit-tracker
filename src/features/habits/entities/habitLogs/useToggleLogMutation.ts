import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
import { queryKeys } from "@/shared/lib/query/queryKeys";
import type { LogEntry } from "@/features/habits/models";
import { TOGGLE_LOG_MUTATION_KEY } from "./constants";
import type { ToggleLogInput } from "./types";
import { useLogsClient } from "./useLogsClient";
import { findLogId, isOptimisticLog, isPendingToggle, makeOptimisticLog } from "./utils";

type ToggleLogContext = { previous: LogEntry[] | undefined };

/**
 * Marks a day as done (POST) or unmarks it (DELETE of the cached log id).
 * Optimistic: the cached logs change on click and roll back when the request fails.
 */
export const useToggleLogMutation = () => {
  const scope = useDataScope();
  const client = useLogsClient();
  const queryClient = useQueryClient();
  const logsKey = queryKeys.logs(scope);

  const mutation = useMutation<number | null, Error, ToggleLogInput, ToggleLogContext>({
    mutationKey: TOGGLE_LOG_MUTATION_KEY,
    mutationFn: (input) => client.toggleLog(input),
    onMutate: async ({ habitId, date, existingLogId }) => {
      // A refetch in flight would overwrite the optimistic change with the old list
      await queryClient.cancelQueries({ queryKey: logsKey });
      const previous = queryClient.getQueryData<LogEntry[]>(logsKey);
      queryClient.setQueryData<LogEntry[]>(logsKey, (logs = []) =>
        existingLogId === undefined
          ? [...logs, makeOptimisticLog(habitId, date)]
          : logs.filter((log) => log.id !== existingLogId)
      );
      return { previous };
    },
    onSuccess: (logId, { habitId, date }) => {
      if (logId === null) return;
      // Give the placeholder its server id, so unmarking right away deletes the real row
      queryClient.setQueryData<LogEntry[]>(logsKey, (logs = []) =>
        logs.map((log) => (isOptimisticLog(log, habitId, date) ? { ...log, id: logId } : log))
      );
    },
    onError: (_error, _input, context) => {
      if (context) queryClient.setQueryData(logsKey, context.previous);
    },
    onSettled: async () => {
      // Refetch once the last toggle of a burst settles, so it never undoes a pending click
      if (queryClient.isMutating({ mutationKey: TOGGLE_LOG_MUTATION_KEY }) > 1) return;
      await queryClient.invalidateQueries({ queryKey: logsKey });
    },
  });

  const { mutateAsync } = mutation;

  /**
   * @returns the server answer (new log id, or null when unmarked); undefined when that day is
   * still saving, so the click is ignored instead of acting on the placeholder log
   */
  const toggle = useCallback(
    async ({ habitId, date }: Pick<ToggleLogInput, "habitId" | "date">) => {
      if (isPendingToggle(queryClient, habitId, date)) return undefined;
      const logs = queryClient.getQueryData<LogEntry[]>(logsKey) ?? [];
      return mutateAsync({ habitId, date, existingLogId: findLogId(logs, habitId, date) });
    },
    [queryClient, logsKey, mutateAsync]
  );

  return { ...mutation, toggle };
};
