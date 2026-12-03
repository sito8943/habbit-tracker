export const PROGRESS_TEXT = {
  done: (done: number, total: number) => `${done}/${total} done`,
  percent: (percent: number) => `${percent}%`,
  streak: (days: number) => (days === 1 ? "1-day streak" : `${days}-day streak`),
} as const;
