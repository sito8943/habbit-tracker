export type UseTodayViewResult = {
  greeting: string;
  /** Selected day in words, e.g. "Thursday, December 3" */
  dateLabel: string;
  isToday: boolean;
  backToToday: () => void;
  newHabitOpen: boolean;
  openNewHabit: () => void;
  closeNewHabit: () => void;
  isLoading: boolean;
  isEmpty: boolean;
};
