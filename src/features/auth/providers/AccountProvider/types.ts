import type { ReactNode } from "react";
import type { Account } from "../../models";

export interface AccountContextValue {
  account: Account;
  /** Signed in with a Sito account */
  isAuthenticated: boolean;
  /** Using the app without an account; data stays in this browser */
  isGuest: boolean;
  /** Signed in or guest: may open the app */
  hasAccess: boolean;
  /** True while the stored session is validated against sito-auth */
  isLoading: boolean;
  /** Signs in and stores the account; rejects with the HttpError on failure */
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  /** Starts guest mode; habits are saved in this browser */
  continueAsGuest: () => void;
  /** Revokes the tokens (or leaves guest mode) and clears the local account; guest habits stay */
  signOut: () => Promise<void>;
}

export interface AccountProviderProps {
  children: ReactNode;
  /** Skips session restore and starts with this account (tests) */
  initialAccount?: Account;
}
