import { useMemo } from "react";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import { useApiManager } from "@/shared/providers/Api";
import { GuestStore } from "@/features/habits/entities/guest";
import { GuestHabitsClient } from "./GuestHabitsClient";
import { HabitsClient } from "./HabitsClient";
import type { HabitsClientContract } from "./types";

/** @returns the servers/habits client, or the browser-storage one in guest mode */
export const useHabitsClient = (): HabitsClientContract => {
  const { http } = useApiManager();
  const { isGuest } = useAccount();
  return useMemo(
    () => (isGuest ? new GuestHabitsClient(new GuestStore(localStorage)) : new HabitsClient(http)),
    [http, isGuest]
  );
};
