import { USER_STORAGE_KEY } from "../../constants";
import type { Account, AuthUser } from "../../models";

const isAuthUser = (value: unknown): value is AuthUser => {
  if (typeof value !== "object" || value === null) return false;
  const { id, email } = value as Record<string, unknown>;
  return typeof id === "number" && typeof email === "string";
};

/**
 * @returns the stored user snapshot, or an empty account when missing or invalid
 */
export const readStoredAccount = (): Account => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    const stored: unknown = raw ? JSON.parse(raw) : null;
    const user =
      typeof stored === "object" && stored !== null
        ? (stored as Record<string, unknown>).user
        : undefined;
    return isAuthUser(user) ? { user } : {};
  } catch {
    return {};
  }
};

/** @param account - account snapshot to keep for offline starts */
export const storeAccount = (account: Account): void => {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(account));
  } catch (error) {
    console.warn(error);
  }
};

export const removeStoredAccount = (): void => {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch (error) {
    console.warn(error);
  }
};
