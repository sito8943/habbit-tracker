export type UseTodayViewResult = {
  greeting: string;
  /** Selected day in words, e.g. "Thursday, December 3" */
  dateLabel: string;
  isToday: boolean;
  backToToday: () => void;
  isLoading: boolean;
  /** Loaded and no habits: not while loading or after a failed load */
  isEmpty: boolean;
  hasHabits: boolean;
};
