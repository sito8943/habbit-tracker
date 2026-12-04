export const GOAL_PROGRESS_TEXT = {
  title: "Goal",
  count: (done: number, total: number) => `${done}/${total} times`,
  remaining: (left: number) => (left === 0 ? "Goal reached." : `${left} to go.`),
  ariaLabel: "Goal progress",
} as const;
