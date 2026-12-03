export const SELECTED_HABIT_TEXT = {
  markToday: "Mark today as done",
  markDay: "Mark as done",
  undoToday: "Undo today",
  undoDay: "Undo",
  keepStreak: (label: string) => `Keeps your ${label} going.`,
  startStreak: "Starts your first streak.",
  undoHint: "This day counts as not done.",
  days: (count: number) => (count === 1 ? "day" : "days"),
} as const;
