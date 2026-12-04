import type { HttpClient } from "../../../../shared/lib/http";
import { fetchAllPages, parseIdList } from "../../../../shared/lib/api";
import type { Habit } from "../../models";
import { HABITS_BATCH_PATH, HABITS_PATH } from "./constants";
import type { CreateHabitInput, HabitsClientContract, UpdateHabitInput } from "./types";
import { buildCreateHabitPayload, buildUpdateHabitPayload, isLiveHabit, parseHabit } from "./utils";

export class HabitsClient implements HabitsClientContract {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  async listHabits(): Promise<Habit[]> {
    const habits = await fetchAllPages(this.http, { path: HABITS_PATH, parseItem: parseHabit });
    return habits.filter(isLiveHabit);
  }

  async createHabit(input: CreateHabitInput): Promise<number> {
    const body = [buildCreateHabitPayload(input, crypto.randomUUID())];
    const ids = parseIdList(await this.http.post<unknown>(HABITS_BATCH_PATH, body), "habit");
    const [id] = ids;
    if (id === undefined) throw new Error("The server did not return the new habit id");
    return id;
  }

  async updateHabit(input: UpdateHabitInput): Promise<void> {
    await this.http.patch<unknown>(HABITS_BATCH_PATH, [buildUpdateHabitPayload(input)]);
  }

  async deleteHabits(ids: number[]): Promise<void> {
    await this.http.delete<void>(HABITS_PATH, ids);
  }
}
