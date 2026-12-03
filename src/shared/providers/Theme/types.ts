import type { ReactNode } from "react";

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export type ThemeContextValue = {
  /** What the user picked; "system" follows the OS setting. */
  mode: ThemeMode;
  /** The theme actually shown. */
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  /** Switch between light and dark (leaves "system"). */
  toggle: () => void;
};

export type ThemeProviderProps = {
  children: ReactNode;
};
