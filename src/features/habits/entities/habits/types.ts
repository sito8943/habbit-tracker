import type { Habit } from "@/features/habits/models";
import type { HabitFrequency, HabitKind } from "@/features/habits/models";

/** What the new/edit habit dialog can set */
export type HabitFields = {
  name: string;
  /** `#RRGGBB` */
  color: string;
  /** Font Awesome name from the shared catalog (or one kept from another client); none = default */
  icon?: string;
  /** Build = something to do; quit = something to stop (its logs are relapses) */
  kind: HabitKind;
  /** Quit habits are always "daily" with a value of 1 */
  frequency: HabitFrequency;
  /** Weekday bitmask (Monday = bit 0), every-N days, or times per week/month; 0 for daily */
  frequencyValue: number;
  /** `HH:mm` */
  time?: string;
  goal?: number;
  /** `YYYY-MM-DD`, inclusive; none = no end */
  endDate?: string;
  /** Id of one of the user's categories; none = no category */
  categoryId?: number;
};

export type CreateHabitInput = HabitFields;

/** The habit as the server has it plus the new field values (the server replaces the whole row) */
export type UpdateHabitInput = {
  habit: Habit;
  fields: HabitFields;
  /** `updatedAt` of the row the form was opened with (not the live one); sent as `baseUpdatedAt` */
  baseUpdatedAt: string;
};

/** Create body of POST /habits/batch (server fields excluded) */
export type HabitCreatePayload = Omit<Habit, "id" | "createdAt" | "updatedAt" | "deletedAt">;

/** Item of PATCH /habits/batch: every field of the row except the server timestamps */
export type HabitUpdatePayload = Omit<
  Habit,
  "createdAt" | "updatedAt" | "deletedAt" | "categoryId" | "icon"
> & {
  /** null clears the icon: PATCH replaces the whole row */
  icon: string | null;
  /** null clears the category: PATCH replaces the whole row */
  categoryId: number | null;
  /** `updatedAt` of the row the form was opened with; the server answers 409 when it changed since */
  baseUpdatedAt: string;
};

export interface HabitsClientContract {
  /** Live habits (soft-deleted rows are dropped) */
  listHabits: () => Promise<Habit[]>;
  /** @returns the server id of the new habit */
  createHabit: (input: CreateHabitInput) => Promise<number>;
  updateHabit: (input: UpdateHabitInput) => Promise<void>;
  deleteHabits: (ids: number[]) => Promise<void>;
}
