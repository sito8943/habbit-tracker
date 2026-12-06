import type { TFunction } from "i18next";

/** @param t - `calendar` translator */
export const getDaySummary = (done: number, total: number, t: TFunction<"calendar">): string => {
  if (total === 0) return t("panel.summary.noHabits");
  if (done === total) return t("panel.summary.allDone");
  return done === 0 ? t("panel.summary.noneDone") : t("panel.summary.someDone");
};
