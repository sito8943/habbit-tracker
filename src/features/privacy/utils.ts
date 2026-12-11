import { CONSENT_VERSION } from "./constants";
import type { StoredConsent } from "./types";

const parseStored = (raw: string | null): unknown => {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
};

/**
 * @param storageKey - localStorage key
 * @returns the stored choice, or null when there is none (or it is from an older version, or
 * malformed)
 */
export const readStoredConsent = (storageKey: string): StoredConsent | null => {
  const stored = parseStored(localStorage.getItem(storageKey));
  if (typeof stored !== "object" || stored === null) return null;
  const { analytics, version, decidedAt } = stored as Record<string, unknown>;
  if (
    typeof analytics !== "boolean" ||
    version !== CONSENT_VERSION ||
    typeof decidedAt !== "string"
  )
    return null;
  return { analytics, version, decidedAt };
};

/**
 * @param storageKey - localStorage key
 * @param analytics - whether anonymous usage analytics is allowed
 * @param now - date of the choice
 * @returns the stored choice
 */
export const persistConsent = (
  storageKey: string,
  analytics: boolean,
  now: Date = new Date()
): StoredConsent => {
  const consent: StoredConsent = {
    analytics,
    version: CONSENT_VERSION,
    decidedAt: now.toISOString(),
  };
  localStorage.setItem(storageKey, JSON.stringify(consent));
  return consent;
};

export const clearStoredConsent = (storageKey: string): void => {
  localStorage.removeItem(storageKey);
};
