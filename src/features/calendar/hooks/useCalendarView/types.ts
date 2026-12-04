/** Month shown in the grid; `month` is 0-based like `Date#getMonth` */
export type VisibleMonth = {
  year: number;
  month: number;
};

export type UseCalendarViewResult = VisibleMonth & {
  /** e.g. "December 2026" */
  monthLabel: string;
  isCurrentMonth: boolean;
  onPrev: () => void;
  onNext: () => void;
  /** Shows the current month and selects today */
  onToday: () => void;
};
