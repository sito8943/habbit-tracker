import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useCategoriesClient } from "@/features/categories/entities/categories/useCategoriesClient";
import { useHabitsClient } from "@/features/habits/entities/habits/useHabitsClient";
import { useLogsClient } from "@/features/habits/entities/habitLogs/useLogsClient";
import { backupFileName, buildBackup, serializeBackup } from "@/features/backup/utils/backup";
import { downloadTextFile } from "@/features/backup/utils/file";

/** Reads the current user's habits, logs and categories and downloads them as a JSON file */
export const useExportBackup = () => {
  const habitsClient = useHabitsClient();
  const logsClient = useLogsClient();
  const categoriesClient = useCategoriesClient();
  const track = useTrackFeature();

  const [phase, setPhase] = useState<"reading" | "saving" | null>(null);

  const mutation = useMutation({
    mutationFn: async (): Promise<string> => {
      setPhase("reading");
      const [habits, logs, categories] = await Promise.all([
        habitsClient.listHabits(),
        logsClient.listLogs(),
        categoriesClient.listCategories(),
      ]);
      setPhase("saving");
      const now = new Date();
      const fileName = backupFileName(now);
      downloadTextFile(
        fileName,
        serializeBackup(buildBackup({ habits, logs, categories }, now)),
        "application/json"
      );
      return fileName;
    },
    onSuccess: () => track("data.export"),
    onSettled: () => setPhase(null),
  });

  return { ...mutation, phase };
};
