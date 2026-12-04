import { DAY_PANEL_SUMMARY } from "./constants";

export const getDaySummary = (done: number, total: number): string => {
  if (total === 0) return DAY_PANEL_SUMMARY.noHabits;
  if (done === total) return DAY_PANEL_SUMMARY.allDone;
  return done === 0 ? DAY_PANEL_SUMMARY.noneDone : DAY_PANEL_SUMMARY.someDone;
};
