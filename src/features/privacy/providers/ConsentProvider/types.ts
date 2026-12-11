import type { ReactNode } from "react";

export interface ConsentContextValue {
  /** null until the user chooses */
  analytics: boolean | null;
  /** The notice is shown: no choice yet */
  isNoticeOpen: boolean;
  setAnalytics: (allowed: boolean) => void;
}

export interface ConsentProviderProps {
  children: ReactNode;
}
