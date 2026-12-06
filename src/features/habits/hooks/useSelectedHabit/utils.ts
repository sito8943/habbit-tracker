import type { TFunction } from "i18next";

type ActionTextInput = {
  logged: boolean;
  isToday: boolean;
};

/**
 * @param t - `habits` translator
 * @returns the toggle button label for the selected day
 */
export const getActionText = ({ logged, isToday }: ActionTextInput, t: TFunction<"habits">) => {
  if (logged) return isToday ? t("actions.undoToday") : t("actions.undoDay");
  return isToday ? t("actions.markToday") : t("actions.markDay");
};
