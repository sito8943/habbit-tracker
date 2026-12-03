/** Query keys are scoped by the signed-in user id so accounts never share cache */
export const queryKeys = {
  habits: (userId: number | undefined) => ["habits", userId ?? null] as const,
  logs: (userId: number | undefined) => ["logs", userId ?? null] as const,
};
