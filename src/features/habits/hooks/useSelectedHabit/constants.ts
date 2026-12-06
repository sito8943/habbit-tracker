export const SELECTED_HABIT_TEXT = {
  markToday: "Mark today as done",
  markDay: "Mark as done",
  undoToday: "Undo today",
  undoDay: "Undo",
  days: (count: number) => (count === 1 ? "day" : "days"),
} as const;
