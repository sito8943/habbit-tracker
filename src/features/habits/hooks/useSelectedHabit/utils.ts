import type { TFunction } from "i18next";

type ActionTextInput = {
  logged: boolean;
  isToday: boolean;
  /** Quit habit: the action logs a relapse instead of a completion */
  isQuit?: boolean;
};

/**
 * @param t - `habits` translator
 * @returns the toggle button label for the selected day
 */
export const getActionText = (
  { logged, isToday, isQuit = false }: ActionTextInput,
  t: TFunction<"habits">
) => {
  if (isQuit) {
    if (logged) return isToday ? t("actions.undoRelapseToday") : t("actions.undoRelapseDay");
    return isToday ? t("actions.relapseToday") : t("actions.relapseDay");
  }
  if (logged) return isToday ? t("actions.undoToday") : t("actions.undoDay");
  return isToday ? t("actions.markToday") : t("actions.markDay");
};
