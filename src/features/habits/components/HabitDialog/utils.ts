import { isCountedFrequency, type HabitFormValues } from "@/features/habits/hooks";

/** @returns the text of the number input of the picked frequency, empty when it has none */
export const getActiveCount = (values: HabitFormValues): string =>
  isCountedFrequency(values.frequency) ? values.counts[values.frequency] : "";
