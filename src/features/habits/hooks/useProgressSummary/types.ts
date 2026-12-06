export type HeatLevel = 0 | 1 | 2 | 3 | 4;

export type HeatCell = {
  /** `YYYY-MM-DD` */
  date: string;
  level: HeatLevel;
  isToday: boolean;
  isFuture: boolean;
};

export type UseProgressSummaryResult = {
  doneCount: number;
  total: number;
  /** 0..100 */
  percent: number;
  /** Days in a row with every habit done */
  streak: number;
  expanded: boolean;
  toggleExpanded: () => void;
  /** Consecutive days, oldest first, the last one is today */
  heat: HeatCell[];
};
