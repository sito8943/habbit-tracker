import { useMemo } from "react";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import { useApiManager } from "@/shared/providers/Api";
import { GuestStore } from "@/features/habits/entities/guest";
import { CategoriesClient } from "./CategoriesClient";
import { GuestCategoriesClient } from "./GuestCategoriesClient";
import type { CategoriesClientContract } from "./types";

/** @returns the servers/habits client, or the browser-storage one in guest mode */
export const useCategoriesClient = (): CategoriesClientContract => {
  const { http } = useApiManager();
  const { isGuest } = useAccount();
  return useMemo(
    () =>
      isGuest
        ? new GuestCategoriesClient(new GuestStore(localStorage))
        : new CategoriesClient(http),
    [http, isGuest]
  );
};
