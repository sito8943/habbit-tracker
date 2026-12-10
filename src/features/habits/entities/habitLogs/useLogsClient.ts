import { useMemo } from "react";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import { useApiManager } from "@/shared/providers/Api";
import { GuestStore } from "@/features/habits/entities/guest";
import { GuestLogsClient } from "./GuestLogsClient";
import { LogsClient } from "./LogsClient";
import type { LogsClientContract } from "./types";

/** @returns the servers/habits client, or the browser-storage one in guest mode */
export const useLogsClient = (): LogsClientContract => {
  const { http } = useApiManager();
  const { isGuest } = useAccount();
  return useMemo(
    () => (isGuest ? new GuestLogsClient(new GuestStore(localStorage)) : new LogsClient(http)),
    [http, isGuest]
  );
};
