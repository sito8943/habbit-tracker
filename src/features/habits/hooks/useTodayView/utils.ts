import type { TFunction } from "i18next";
import { AFTERNOON_HOUR, EVENING_HOUR } from "./constants";

/**
 * @param hour - local hour, 0..23
 * @param t - `habits` translator
 */
export const getGreeting = (hour: number, t: TFunction<"habits">): string => {
  if (hour >= EVENING_HOUR) return t("today.greeting.evening");
  if (hour >= AFTERNOON_HOUR) return t("today.greeting.afternoon");
  return t("today.greeting.morning");
};
