import type { TFunction } from "i18next";
import { StreakUnit, type PeriodProgress } from "@/features/habits/models";

/** "2/3 this week" or "2/3 this month", like mobile `periodText` */
export const getPeriodLabel = (period: PeriodProgress, t: TFunction<"habits">): string =>
  t(period.unit === StreakUnit.Months ? "period.thisMonth" : "period.thisWeek", {
    done: period.done,
    target: period.target,
  });
