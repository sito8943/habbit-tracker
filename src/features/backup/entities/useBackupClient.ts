import { useMemo } from "react";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import { GuestStore } from "@/features/habits/entities/guest";
import { useApiManager } from "@/shared/providers/Api";
import { BackupClient } from "./BackupClient";
import { GuestBackupClient } from "./GuestBackupClient";
import type { BackupClientContract } from "./types";

/** @returns the servers/habits importer, or the browser-storage one in guest mode */
export const useBackupClient = (): BackupClientContract => {
  const { http } = useApiManager();
  const { isGuest } = useAccount();
  return useMemo(
    () => (isGuest ? new GuestBackupClient(new GuestStore(localStorage)) : new BackupClient(http)),
    [http, isGuest]
  );
};
