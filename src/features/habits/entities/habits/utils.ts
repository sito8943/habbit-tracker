import {
  expectRecord,
  readNumber,
  readOneOf,
  readOptionalNumber,
  readOptionalString,
  readString,
} from "@/shared/lib/api";
import { HABIT_FREQUENCIES, HABIT_KINDS, type Habit } from "@/features/habits/models";
import { today } from "@/features/habits/utils/habits";
import type {
  CreateHabitInput,
  HabitCreatePayload,
  HabitUpdatePayload,
  UpdateHabitInput,
} from "./types";

const LABEL = "habit";

/**
 * @param value - one raw habit from the API
 * @returns the validated habit
 * @throws ApiValidationError when a field is missing or has the wrong type
 */
export const parseHabit = (value: unknown): Habit => {
  const record = expectRecord(value, LABEL);
  // Fields this app does not know are kept (and sent back on update) so no data is lost
  return {
    ...record,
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
    endDate: readOptionalString(record, "endDate", LABEL),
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
 * @param input - fields from the new habit dialog
 * @param clientId - new UUID for idempotent replays
 * @returns create body for a habit starting today
 */
export const buildCreateHabitPayload = (
  input: CreateHabitInput,
  clientId: string
): HabitCreatePayload => ({
  clientId,
  name: input.name,
  color: input.color,
  icon: input.icon,
  kind: input.kind,
  frequency: input.frequency,
  frequencyValue: input.frequencyValue,
  goal: input.goal,
  time: input.time,
  startDate: today(),
  endDate: input.endDate,
  categoryId: input.categoryId,
});

/**
 * @returns the habit with the new field values (kind and icon included, like mobile); start date and
 * any field this app does not know stay as they were (PATCH replaces the whole row, so a cleared time, goal or
 * end date is simply left out)
 */
export const buildUpdateHabitPayload = ({
  habit,
  fields,
  baseUpdatedAt,
}: UpdateHabitInput): HabitUpdatePayload => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { createdAt, updatedAt, deletedAt, goal, time, endDate, categoryId, icon, ...kept } = habit;
  return {
    ...kept,
    name: fields.name,
    color: fields.color,
    icon: fields.icon ?? null,
    kind: fields.kind,
    frequency: fields.frequency,
    frequencyValue: fields.frequencyValue,
    goal: fields.goal,
    time: fields.time,
    endDate: fields.endDate ?? null,
    categoryId: fields.categoryId ?? null,
    baseUpdatedAt,
  };
};
