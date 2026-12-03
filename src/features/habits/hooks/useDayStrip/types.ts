export type DayFill = "none" | "partial" | "full";

export type DayStripItem = {
  /** `YYYY-MM-DD` */
  date: string;
  dayOfMonth: number;
  weekday: string;
  /** Full date in words, for screen readers */
  label: string;
  isToday: boolean;
  isSelected: boolean;
  isFuture: boolean;
  fill: DayFill;
};

export type UseDayStripResult = {
  days: DayStripItem[];
  onPick: (date: string) => void;
};
