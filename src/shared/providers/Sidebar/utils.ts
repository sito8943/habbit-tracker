import { SIDEBAR_COLLAPSED, SIDEBAR_OPEN, SIDEBAR_STORAGE_KEY } from "./constants";

/** @returns whether the stored choice is collapsed (open by default) */
export const readStoredCollapsed = (): boolean => {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === SIDEBAR_COLLAPSED;
  } catch {
    return false;
  }
};

export const storeCollapsed = (collapsed: boolean) => {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_OPEN);
  } catch {
    // Storage can be blocked (private mode); the choice then lasts the session.
  }
};
