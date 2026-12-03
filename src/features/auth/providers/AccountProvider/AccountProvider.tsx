import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { isHttpError } from "../../../../shared/lib/http";
import { useApiManager } from "../../../../shared/providers/Api";
import type { Account } from "../../models";
import { AccountContext } from "./AccountContext";
import { INVALID_SESSION_STATUSES } from "./constants";
import type { AccountContextValue, AccountProviderProps } from "./types";
import { readStoredAccount, removeStoredAccount, storeAccount } from "./utils";

/**
 * Signed-in user state, kept in sync with the session
 */
export const AccountProvider = ({ children, initialAccount }: AccountProviderProps) => {
  const { user: userClient } = useApiManager();
  const queryClient = useQueryClient();

  const [account, setAccount] = useState<Account>(() => {
    if (initialAccount) return initialAccount;
    return userClient.hasSession() ? readStoredAccount() : {};
  });
  const [isLoading, setIsLoading] = useState(() => !initialAccount && userClient.hasSession());

  // Every way out of the session (sign-out, failed refresh, other tab) lands here: drop the
  // cached habits/logs so the next user never sees them
  const clearAccount = useCallback(() => {
    setAccount({});
    removeStoredAccount();
    queryClient.clear();
  }, [queryClient]);

  // The session can end anywhere (failed refresh, other tab, sign-out)
  useEffect(
    () =>
      userClient.onSessionChange((tokens) => {
        if (!tokens) clearAccount();
      }),
    [userClient, clearAccount]
  );

  // Validate the stored session once on mount
  useEffect(() => {
    if (initialAccount || !userClient.hasSession()) return;

    let cancelled = false;
    const restore = async () => {
      try {
        const user = await userClient.getSession();
        if (cancelled) return;
        setAccount({ user });
        storeAccount({ user });
      } catch (error) {
        if (cancelled) return;
        if (isHttpError(error, ...INVALID_SESSION_STATUSES)) {
          await userClient.signOut();
          clearAccount();
        } else {
          // Offline or server down: keep the stored account
          console.warn(error);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void restore();

    return () => {
      cancelled = true;
    };
  }, [initialAccount, userClient, clearAccount]);

  const signIn = useCallback<AccountContextValue["signIn"]>(
    async (email, password, rememberMe) => {
      const user = await userClient.signIn(email, password, rememberMe);
      setAccount({ user });
      storeAccount({ user });
    },
    [userClient]
  );

  const signOut = useCallback(async () => {
    clearAccount();
    await userClient.signOut();
  }, [userClient, clearAccount]);

  const value = useMemo<AccountContextValue>(
    () => ({
      account,
      isAuthenticated: account.user !== undefined,
      isLoading,
      signIn,
      signOut,
    }),
    [account, isLoading, signIn, signOut]
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
};
