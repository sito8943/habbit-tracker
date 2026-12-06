import type { ReactNode } from "react";

export type SidebarContextValue = {
  /** Icons-only column (from `md` up) */
  collapsed: boolean;
  toggle: () => void;
};

export type SidebarProviderProps = {
  children: ReactNode;
};
