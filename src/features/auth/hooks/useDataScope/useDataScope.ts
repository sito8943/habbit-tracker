import type { DataScope } from "../../../../shared/lib/query/types";
import { useAccount } from "../../providers/AccountProvider";

/** @returns the signed-in user id, "guest" in guest mode, or undefined when signed out */
export const useDataScope = (): DataScope | undefined => {
  const { account, isGuest } = useAccount();
  if (isGuest) return "guest";
  return account.user?.id;
};
