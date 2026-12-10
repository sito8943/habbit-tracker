import type { HabitFrequency } from "@/features/habits/models";

export type HabitFrequencyFieldProps = {
  frequency: HabitFrequency;
  /** Weekday bitmask, Monday = bit 0 */
  weekdays: number;
  /** Text of the number input of the picked frequency (counted frequencies only) */
  count: string;
  onFrequencySelect: (frequency: HabitFrequency) => void;
  onWeekdayToggle: (index: number) => void;
  onCountChange: (count: string) => void;
};
