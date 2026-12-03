import { SELECTED_HABIT_TEXT } from "./constants";

type ActionTextInput = {
  logged: boolean;
  isToday: boolean;
  streak: number;
  streakLabel: string;
};

export const getActionText = ({ logged, isToday, streak, streakLabel }: ActionTextInput) => {
  if (logged) {
    return {
      label: isToday ? SELECTED_HABIT_TEXT.undoToday : SELECTED_HABIT_TEXT.undoDay,
      hint: SELECTED_HABIT_TEXT.undoHint,
    };
  }
  return {
    label: isToday ? SELECTED_HABIT_TEXT.markToday : SELECTED_HABIT_TEXT.markDay,
    hint:
      streak > 0 ? SELECTED_HABIT_TEXT.keepStreak(streakLabel) : SELECTED_HABIT_TEXT.startStreak,
  };
};
