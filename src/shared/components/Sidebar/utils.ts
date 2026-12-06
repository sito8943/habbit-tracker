import { SETTINGS_ITEM, SIGN_IN_ITEM, SIGN_OUT_ITEM } from "./constants";
import type { SidebarItem } from "./types";

/**
 * @param isGuest - guest mode (no account)
 * @returns the footer rows: Settings, then Sign in (guest) or Sign out
 */
export const getFooterItems = (isGuest: boolean): SidebarItem[] => [
  SETTINGS_ITEM,
  isGuest ? SIGN_IN_ITEM : SIGN_OUT_ITEM,
];
