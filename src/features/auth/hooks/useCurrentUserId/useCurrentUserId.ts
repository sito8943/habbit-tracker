import { useAccount } from "@/features/auth/providers/AccountProvider";

/** @returns id of the signed-in user, or undefined when signed out */
export const useCurrentUserId = (): number | undefined => {
  const { account } = useAccount();
  return account.user?.id;
};
