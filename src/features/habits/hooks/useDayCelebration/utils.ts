import { CELEBRATED_STORAGE_KEY } from "./constants";

export const wasCelebrated = (day: string): boolean => {
  try {
    return localStorage.getItem(CELEBRATED_STORAGE_KEY) === day;
  } catch {
    return false;
  }
};

export const markCelebrated = (day: string): void => {
  try {
    localStorage.setItem(CELEBRATED_STORAGE_KEY, day);
  } catch {
    // storage unavailable: worst case it can celebrate again
  }
};
