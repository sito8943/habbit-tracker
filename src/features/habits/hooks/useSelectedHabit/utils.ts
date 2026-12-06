import { SELECTED_HABIT_TEXT } from "./constants";

type ActionTextInput = {
  logged: boolean;
  isToday: boolean;
};

/** @returns the toggle button label for the selected day */
export const getActionText = ({ logged, isToday }: ActionTextInput) => {
  if (logged) return isToday ? SELECTED_HABIT_TEXT.undoToday : SELECTED_HABIT_TEXT.undoDay;
  return isToday ? SELECTED_HABIT_TEXT.markToday : SELECTED_HABIT_TEXT.markDay;
};
