import { describe, expect, it } from "vitest";
import {
  HabitKind,
  StreakUnit,
  WeekStart,
  type Frequency,
  type Habit,
} from "@/features/habits/models";
import { frequencyStorage, normalizeFrequency } from "./frequency";
import { addDays, parseDate } from "./habits";
import type { LogEntry } from "@/features/habits/models";
import {
  bestStreak,
  createHabitSchedule,
  createSchedules,
  dayCompletion,
  perfectDaysStreak,
  streak,
  weekdayCounts,
} from "./schedule";

// Ports of mobile ScheduleTest.kt and StreakTest.kt (same inputs, same expected outputs)

const TODAY = "2026-11-22"; // Sunday
const d = (daysAgo: number) => addDays(TODAY, -daysAgo);
const MON = 1 << 0;
const TUE = 1 << 1;
const WED = 1 << 2;
const THU = 1 << 3;
const FRI = 1 << 4;
const SAT = 1 << 5;
const SUN = 1 << 6;

const daily: Frequency = { type: "daily" };

type Options = { kind?: Habit["kind"]; start?: string; goal?: number; end?: string };

const habitOf = (frequency: Frequency = daily, options: Options = {}) => ({
  kind: options.kind ?? HabitKind.Build,
  ...frequencyStorage(frequency),
  goal: options.goal,
  startDate: options.start ?? d(30),
  endDate: options.end ?? null,
});

const scheduleOf = (
  frequency: Frequency,
  logs: string[],
  weekStart: WeekStart = WeekStart.Monday,
  options: Options = {}
) => createHabitSchedule(habitOf(frequency, options), logs, weekStart);

describe("ScheduleTest", () => {
  it("frequency round-trips through storage", () => {
    const all: Frequency[] = [
      daily,
      { type: "weekdays", mask: MON | FRI | SUN },
      { type: "interval", days: 3 },
      { type: "week", times: 2 },
      { type: "month", times: 5 },
      { type: "weekdays_min", mask: TUE | THU | SAT, times: 2 },
    ];
    for (const frequency of all) {
      expect(normalizeFrequency(frequencyStorage(frequency))).toEqual(frequency);
    }
  });

  it("weekdays are due only on their days and streak skips the others", () => {
    // Fri 20, Wed 18, Mon 16 done; Fri 13 missed
    const s = scheduleOf({ type: "weekdays", mask: MON | WED | FRI }, [d(2), d(4), d(6)]);
    expect(s.isDue(TODAY)).toBe(false);
    expect(s.isDue(d(2))).toBe(true);
    expect(s.streak(TODAY).current).toBe(3);
  });

  it("every n days is due again n days after the last time", () => {
    const s = scheduleOf({ type: "interval", days: 3 }, [d(2), d(5), d(8)]);
    expect(s.isDue(TODAY)).toBe(false); // 2 days since last
    expect(s.isDue(addDays(TODAY, 1))).toBe(true);
    expect(s.streak(TODAY)).toEqual({ current: 3, best: 3, unit: StreakUnit.Times });
    expect(scheduleOf({ type: "interval", days: 3 }, [d(4)]).streak(TODAY).current).toBe(0);
  });

  it("a Saturday and Sunday log share a week only when weeks start on Monday", () => {
    // Sat 21 and Sun 22 Nov, twice a week
    const logs = [d(1), TODAY];
    const mondayWeek = scheduleOf({ type: "week", times: 2 }, logs, WeekStart.Monday);
    expect(mondayWeek.periodProgress(TODAY)).toEqual({
      done: 2,
      target: 2,
      unit: StreakUnit.Weeks,
    });
    expect(mondayWeek.streak(TODAY).current).toBe(1);

    const sundayWeek = scheduleOf({ type: "week", times: 2 }, logs, WeekStart.Sunday);
    expect(sundayWeek.periodProgress(TODAY)).toEqual({
      done: 1,
      target: 2,
      unit: StreakUnit.Weeks,
    });
    expect(sundayWeek.streak(TODAY).current).toBe(0);
  });

  it("once a week done on Sunday still counts on Monday when weeks start on Sunday", () => {
    const monday = addDays(TODAY, 1);
    const sundayWeek = scheduleOf({ type: "week", times: 1 }, [TODAY], WeekStart.Sunday);
    expect(sundayWeek.periodProgress(monday)).toEqual({
      done: 1,
      target: 1,
      unit: StreakUnit.Weeks,
    });
    expect(sundayWeek.isOpen(monday)).toBe(false);
    expect(sundayWeek.streak(monday).current).toBe(1);

    const mondayWeek = scheduleOf({ type: "week", times: 1 }, [TODAY], WeekStart.Monday);
    expect(mondayWeek.periodProgress(monday)).toEqual({
      done: 0,
      target: 1,
      unit: StreakUnit.Weeks,
    });
  });

  it("next due day per frequency", () => {
    expect(scheduleOf(daily, []).nextDue(TODAY)).toBe(TODAY);
    expect(scheduleOf(daily, [TODAY]).nextDue(TODAY)).toBe(addDays(TODAY, 1));
    expect(scheduleOf({ type: "weekdays", mask: MON | WED | FRI }, []).nextDue(TODAY)).toBe(
      addDays(TODAY, 1)
    );
    expect(scheduleOf({ type: "interval", days: 3 }, [d(1)]).nextDue(TODAY)).toBe(d(-2));
    // Weekly quota met this week (Mon-Sun): next week starts tomorrow
    expect(scheduleOf({ type: "week", times: 1 }, [d(3)]).nextDue(TODAY)).toBe(addDays(TODAY, 1));
    // Same log, weeks from Sunday: Nov 19 is last week, so today is open
    expect(scheduleOf({ type: "week", times: 1 }, [d(3)], WeekStart.Sunday).nextDue(TODAY)).toBe(
      TODAY
    );
    expect(scheduleOf(daily, [], WeekStart.Monday, { kind: HabitKind.Quit }).nextDue(TODAY)).toBe(
      null
    );
  });

  it("times per week counts complete weeks and the current one once full", () => {
    // Weeks (Mon-Sun): this week Nov 16-22, previous Nov 9-15, Nov 2-8
    const s = scheduleOf({ type: "week", times: 2 }, [d(1), d(3), d(8), d(10), d(15)]);
    expect(s.periodProgress(TODAY)).toEqual({ done: 2, target: 2, unit: StreakUnit.Weeks });
    expect(s.streak(TODAY).current).toBe(2); // this week + previous; Nov 2-8 has 1
    expect(s.isDue(TODAY)).toBe(false);
    expect(s.isOpen(TODAY)).toBe(false); // quota met
  });

  it("times per month counts calendar months", () => {
    const s = scheduleOf({ type: "month", times: 2 }, ["2026-10-03", "2026-10-20", "2026-11-05"]);
    expect(s.periodProgress(TODAY)).toEqual({ done: 1, target: 2, unit: StreakUnit.Months });
    expect(s.streak(TODAY)).toEqual({ current: 1, best: 1, unit: StreakUnit.Months });
  });

  it("quit counts clean days since the last relapse", () => {
    const s = scheduleOf(daily, [d(7)], WeekStart.Monday, {
      kind: HabitKind.Quit,
      start: d(20),
      goal: 10,
    });
    expect(s.streak(TODAY).current).toBe(7);
    expect(s.streak(TODAY).best).toBe(13); // d(20)..d(8)
    expect(s.isDone(TODAY)).toBe(true);
    expect(s.goalReached(TODAY)).toBe(false);
    expect(
      scheduleOf(daily, [TODAY], WeekStart.Monday, { kind: HabitKind.Quit }).streak(TODAY).current
    ).toBe(0);
  });

  it("perfect days skip days with nothing due and spare today", () => {
    const completion = new Map([
      [d(0), 0.5],
      [d(1), 1],
      [d(3), 1],
      [d(4), 0.5],
    ]);
    expect(perfectDaysStreak((day) => completion.get(day) ?? null, TODAY)).toBe(2);
    expect(dayCompletion([], TODAY)).toBeNull();
  });

  it("at least n of some days stores days and times and clamps times to the days", () => {
    expect(frequencyStorage({ type: "weekdays_min", mask: MON | WED, times: 2 })).toEqual({
      frequency: "weekdays_min",
      frequencyValue: 0b101 | (2 << 7),
    });
    expect(normalizeFrequency({ frequency: "weekdays_min", frequencyValue: 1 | (5 << 7) })).toEqual(
      { type: "weekdays_min", mask: MON, times: 1 }
    );
    expect(normalizeFrequency({ frequency: "weekdays_min", frequencyValue: 3 << 7 })).toEqual(
      daily
    );
  });

  it("at least n of some days counts only those days and is open on them while the week is short", () => {
    const mwf = MON | WED | FRI;
    // This week (Mon 16 - Sun 22): Mon 16 done, Sat 21 done (not one of the days)
    const s = scheduleOf({ type: "weekdays_min", mask: mwf, times: 2 }, [d(6), d(1)]);
    expect(s.isFlexible).toBe(true);
    expect(s.periodProgress(TODAY)).toEqual({ done: 1, target: 2, unit: StreakUnit.Weeks });
    expect(s.isDue(d(2))).toBe(false);
    expect(s.isOpen(d(2))).toBe(true); // Friday, quota open
    expect(s.isOpen(TODAY)).toBe(false); // Sunday is not one of the days
    expect(s.isOpen(d(3))).toBe(false); // Thursday either
    expect(s.nextDue(TODAY)).toBe(d(-1)); // next Monday

    // Last week Mon 9 + Wed 11, this week Mon 16 + Wed 18: two weeks in a row
    const done = scheduleOf({ type: "weekdays_min", mask: mwf, times: 2 }, [
      d(13),
      d(11),
      d(6),
      d(4),
    ]);
    expect(done.streak(TODAY)).toEqual({ current: 2, best: 2, unit: StreakUnit.Weeks });
    expect(done.isOpen(d(2))).toBe(false); // quota met
  });

  it("an end day stops due days, next due and freezes streaks", () => {
    const s = scheduleOf(daily, [d(5), d(6), d(7)], WeekStart.Monday, { end: d(5) });
    expect(s.isDue(d(5))).toBe(true);
    expect(s.isDue(d(4))).toBe(false);
    expect(s.isOpen(TODAY)).toBe(false);
    expect(s.isEnded(TODAY)).toBe(true);
    expect(s.isEnded(d(5))).toBe(false);
    expect(s.nextDue(TODAY)).toBeNull();
    expect(s.streak(TODAY).current).toBe(3);
    expect(dayCompletion([s], TODAY)).toBeNull();

    const quit = scheduleOf(daily, [], WeekStart.Monday, {
      kind: HabitKind.Quit,
      start: d(10),
      end: d(3),
    });
    expect(quit.isDone(TODAY)).toBe(false);
    expect(quit.isDone(d(3))).toBe(true);
    expect(quit.goalProgress(TODAY)).toBe(8);
    expect(quit.streak(TODAY).current).toBe(8);
  });
});

describe("StreakTest", () => {
  const sunday = "2026-03-01";
  const ago = (days: number) => addDays(sunday, -days);

  it("counts consecutive days back from today across month ends", () => {
    expect(streak(new Set([sunday, ago(1), ago(2), ago(4)]), sunday)).toBe(3);
  });

  it("stays alive from yesterday while today is not logged yet", () => {
    expect(streak(new Set([ago(1), ago(2)]), sunday)).toBe(2);
  });

  it("is zero when neither today nor yesterday is logged", () => {
    expect(streak(new Set([ago(2)]), sunday)).toBe(0);
  });

  it("best streak is the longest run", () => {
    const days = [1, 2, 3, 5, 6, 7, 8, 10].map((day) => `2026-01-${String(day).padStart(2, "0")}`);
    expect(bestStreak(new Set(days))).toBe(4);
    expect(bestStreak(new Set())).toBe(0);
  });

  it("weekday counts only the window", () => {
    const days = [sunday, addDays(sunday, -7), addDays(sunday, -84), ago(1)];
    const counts = weekdayCounts(days, sunday, 12);
    expect(counts[6]).toBe(2); // Sunday
    expect(counts[5]).toBe(1); // Saturday
    expect(counts[0]).toBe(0); // Monday
  });
});

describe("Frequency normalization (Frequency.from)", () => {
  it("falls back to daily for an empty weekday mask or an unknown type", () => {
    expect(normalizeFrequency({ frequency: "weekdays", frequencyValue: 0 })).toEqual(daily);
    expect(normalizeFrequency({ frequency: "daily", frequencyValue: 0 })).toEqual(daily);
  });

  it("clamps week, month, interval and weekdays_min times", () => {
    expect(normalizeFrequency({ frequency: "week", frequencyValue: 9 })).toEqual({
      type: "week",
      times: 7,
    });
    expect(normalizeFrequency({ frequency: "week", frequencyValue: 0 })).toEqual({
      type: "week",
      times: 1,
    });
    expect(normalizeFrequency({ frequency: "month", frequencyValue: 40 })).toEqual({
      type: "month",
      times: 31,
    });
    expect(normalizeFrequency({ frequency: "interval", frequencyValue: 0 })).toEqual({
      type: "interval",
      days: 1,
    });
    expect(normalizeFrequency({ frequency: "weekdays_min", frequencyValue: 5 })).toEqual({
      type: "weekdays_min",
      mask: 5,
      times: 1,
    });
  });
});

describe("web checks", () => {
  it("weekday index of the fixtures matches the Kotlin ones", () => {
    expect(parseDate(TODAY).getDay()).toBe(0);
  });

  it("weekdays_min weeks follow the week start", () => {
    // Sun Jan 4 + Mon Jan 5: one week from Sunday, two different weeks from Monday
    const logs = ["2026-01-04", "2026-01-05"];
    const frequency: Frequency = { type: "weekdays_min", mask: SUN | MON, times: 2 };
    const fromSunday = scheduleOf(frequency, logs, WeekStart.Sunday);
    expect(fromSunday.periodProgress("2026-01-06")?.done).toBe(2);
    const fromMonday = scheduleOf(frequency, logs, WeekStart.Monday);
    expect(fromMonday.periodProgress("2026-01-06")?.done).toBe(1);
    expect(fromSunday.streak("2026-01-06").current).toBe(1);
    expect(fromMonday.streak("2026-01-06").current).toBe(0);
  });

  it("is not rewritten: a weekdays habit with an empty mask is daily for logic only", () => {
    const s = createHabitSchedule(
      { ...habitOf(), frequency: "weekdays", frequencyValue: 0 },
      [],
      WeekStart.Monday
    );
    expect(s.isDue(TODAY)).toBe(true);
    expect(s.habit.frequencyValue).toBe(0);
  });

  it("weekdays_min is open on a chosen day while the week is short", () => {
    expect(
      scheduleOf({ type: "weekdays_min", mask: WED, times: 1 }, []).isOpen(d(4)) // Wed Nov 18
    ).toBe(true);
  });
});

describe("createSchedules + dayCompletion", () => {
  const habit = (id: number, startDate: string): Habit =>
    ({ id, kind: "build", frequency: "daily", frequencyValue: 1, startDate }) as Habit;
  const log = (habitId: number, logDate: string) => ({ habitId, logDate }) as LogEntry;

  it("measures completion over the habits due and the perfect-days streak", () => {
    const habits = [habit(1, "2026-03-01"), habit(2, "2026-03-05")];
    const logs = [log(1, "2026-03-04"), log(1, "2026-03-05"), log(2, "2026-03-05")];
    const schedules = createSchedules(habits, logs, WeekStart.Monday);

    expect(dayCompletion(schedules, "2026-03-04")).toBe(1);
    expect(dayCompletion(schedules, "2026-03-06")).toBe(0);
    expect(dayCompletion(schedules, "2026-02-01")).toBeNull();
    // 03-06 is still open; 03-05 and 03-04 were perfect, 03-03 was not
    expect(perfectDaysStreak((day) => dayCompletion(schedules, day), "2026-03-06")).toBe(2);
  });
});
