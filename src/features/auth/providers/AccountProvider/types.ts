import type { ReactNode } from "react";
import type { Account } from "../../models";

export interface AccountContextValue {
  account: Account;
  isAuthenticated: boolean;
  /** True while the stored session is validated against sito-auth */
  isLoading: boolean;
  /** Signs in and stores the account; rejects with the HttpError on failure */
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  /** Revokes the tokens and clears the local account */
  signOut: () => Promise<void>;
}

export interface AccountProviderProps {
  children: ReactNode;
  /** Skips session restore and starts with this account (tests) */
  initialAccount?: Account;
}
