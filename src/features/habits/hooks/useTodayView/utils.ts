import { AFTERNOON_HOUR, EVENING_HOUR, GREETING } from "./constants";

export const getGreeting = (hour: number): string => {
  if (hour >= EVENING_HOUR) return GREETING.evening;
  if (hour >= AFTERNOON_HOUR) return GREETING.afternoon;
  return GREETING.morning;
};
