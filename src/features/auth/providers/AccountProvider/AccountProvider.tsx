import { AccountProvider as CoreAccountProvider } from "@sito/app-core/react";
import type { AccountProviderProps as CoreAccountProviderProps } from "@sito/app-core/react";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useApiManager } from "@/shared/providers/Api";
import { GUEST_STORAGE_KEY, USER_STORAGE_KEY } from "@/features/auth/constants";

const GUEST = { enabled: true, storageKey: GUEST_STORAGE_KEY };

type AccountProviderProps = Pick<CoreAccountProviderProps, "children" | "initialAccount">;

/**
 * Signed-in user state, kept in sync with the session. Every way out of the session
 * (sign-out, failed refresh, other tab) and every sign-in drops the cached habits/logs
 * so the next user never sees them.
 */
export const AccountProvider = ({ children, initialAccount }: AccountProviderProps) => {
  const { user: client } = useApiManager();
  const queryClient = useQueryClient();
  const clearCache = useCallback(() => queryClient.clear(), [queryClient]);

  return (
    <CoreAccountProvider
      client={client}
      userStorageKey={USER_STORAGE_KEY}
      guest={GUEST}
      initialAccount={initialAccount}
      onSignOut={clearCache}
      onSignIn={clearCache}
    >
      {children}
    </CoreAccountProvider>
  );
};
