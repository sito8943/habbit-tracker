import type { DataScope } from "./types";

/** Query keys are scoped by user id (or guest) so accounts never share cache */
export const queryKeys = {
  habits: (scope: DataScope | undefined) => ["habits", scope ?? null] as const,
  logs: (scope: DataScope | undefined) => ["logs", scope ?? null] as const,
};
