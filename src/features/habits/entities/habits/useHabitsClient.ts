import { useMemo } from "react";
import { useApiManager } from "../../../../shared/providers/Api";
import { HabitsClient } from "./HabitsClient";

export const useHabitsClient = (): HabitsClient => {
  const { http } = useApiManager();
  return useMemo(() => new HabitsClient(http), [http]);
};
