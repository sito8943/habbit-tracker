import {
  expectRecord,
  readNumber,
  readOneOf,
  readOptionalNumber,
  readOptionalString,
  readString,
} from "../../../../shared/lib/api";
import {
  DEFAULT_HABIT_FREQUENCY,
  DEFAULT_HABIT_FREQUENCY_VALUE,
  DEFAULT_HABIT_KIND,
  HABIT_FREQUENCIES,
  HABIT_KINDS,
  type Habit,
} from "../../models";
import { today } from "../../utils/habits";
import type { CreateHabitInput, HabitCreatePayload } from "./types";

const LABEL = "habit";

/**
 * @param value - one raw habit from the API
 * @returns the validated habit
 * @throws ApiValidationError when a field is missing or has the wrong type
 */
export const parseHabit = (value: unknown): Habit => {
  const record = expectRecord(value, LABEL);
  return {
    id: readNumber(record, "id", LABEL),
    clientId: readString(record, "clientId", LABEL),
    name: readString(record, "name", LABEL),
    color: readString(record, "color", LABEL),
    icon: readOptionalString(record, "icon", LABEL),
    kind: readOneOf(record, "kind", HABIT_KINDS, LABEL),
    frequency: readOneOf(record, "frequency", HABIT_FREQUENCIES, LABEL),
    frequencyValue: readNumber(record, "frequencyValue", LABEL),
    goal: readOptionalNumber(record, "goal", LABEL),
    startDate: readString(record, "startDate", LABEL),
    time: readOptionalString(record, "time", LABEL),
    categoryId: readOptionalNumber(record, "categoryId", LABEL),
    createdAt: readString(record, "createdAt", LABEL),
    updatedAt: readString(record, "updatedAt", LABEL),
    deletedAt: readOptionalString(record, "deletedAt", LABEL),
  };
};

/** @returns whether the habit has not been soft-deleted */
export const isLiveHabit = (habit: Habit): boolean => habit.deletedAt === undefined;

/**
 * @param input - fields from the quick-add form
 * @param clientId - new UUID for idempotent replays
 * @returns create body with the defaults for a daily "build" habit starting today
 */
export const buildCreateHabitPayload = (
  input: CreateHabitInput,
  clientId: string
): HabitCreatePayload => ({
  clientId,
  name: input.name,
  color: input.color,
  kind: DEFAULT_HABIT_KIND,
  frequency: DEFAULT_HABIT_FREQUENCY,
  frequencyValue: DEFAULT_HABIT_FREQUENCY_VALUE,
  startDate: today(),
});
