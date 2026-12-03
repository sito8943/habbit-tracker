import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { isHttpError } from "../../../../shared/lib/http";
import { useApiManager } from "../../../../shared/providers/Api";
import type { Account } from "../../models";
import { AccountContext } from "./AccountContext";
import { INVALID_SESSION_STATUSES } from "./constants";
import type { AccountContextValue, AccountProviderProps } from "./types";
import {
  readGuestFlag,
  readStoredAccount,
  removeStoredAccount,
  storeAccount,
  storeGuestFlag,
} from "./utils";

/**
 * Signed-in user state, kept in sync with the session
 */
export const AccountProvider = ({ children, initialAccount }: AccountProviderProps) => {
  const { user: userClient } = useApiManager();
  const queryClient = useQueryClient();

  const [account, setAccount] = useState<Account>(() => {
    if (initialAccount) return initialAccount;
    if (userClient.hasSession()) return readStoredAccount();
    return readGuestFlag() ? { guest: true } : {};
  });
  const [isLoading, setIsLoading] = useState(() => !initialAccount && userClient.hasSession());

  // Every way out of the session (sign-out, failed refresh, other tab) lands here: drop the
  // cached habits/logs so the next user never sees them
  const clearAccount = useCallback(() => {
    setAccount({});
    removeStoredAccount();
    storeGuestFlag(false);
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
      storeGuestFlag(false);
      queryClient.clear();
      setAccount({ user });
      storeAccount({ user });
    },
    [userClient, queryClient]
  );

  const continueAsGuest = useCallback(() => {
    storeGuestFlag(true);
    setAccount({ guest: true });
  }, []);

  const isGuest = account.user === undefined && account.guest === true;

  const signOut = useCallback(async () => {
    clearAccount();
    // A guest has no tokens to revoke
    if (!isGuest) await userClient.signOut();
  }, [userClient, clearAccount, isGuest]);

  const value = useMemo<AccountContextValue>(
    () => ({
      account,
      isAuthenticated: account.user !== undefined,
      isGuest,
      hasAccess: account.user !== undefined || isGuest,
      isLoading,
      signIn,
      continueAsGuest,
      signOut,
    }),
    [account, isGuest, isLoading, signIn, continueAsGuest, signOut]
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
};
