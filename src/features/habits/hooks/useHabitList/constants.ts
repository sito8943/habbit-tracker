export const HABIT_LIST_TEXT = {
  noStreak: "No streak yet",
  streak: (days: number) => (days === 1 ? "1-day streak" : `${days}-day streak`),
  markDone: (name: string) => `Mark ${name} as done`,
} as const;
