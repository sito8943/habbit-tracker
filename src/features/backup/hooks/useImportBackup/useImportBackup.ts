import { useCallback, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDataScope } from "@/features/auth/hooks";
import { queryKeys } from "@/shared/lib/query/queryKeys";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useBackupClient } from "@/features/backup/entities/useBackupClient";
import type { BackupProgress } from "@/features/backup/entities/types";
import type { BackupData, BackupError } from "@/features/backup/models/types";
import { parseBackup } from "@/features/backup/utils/backup";
import { readFileText } from "@/features/backup/utils/file";
import type { ImportBackupState, ImportCounts } from "./types";
import { countBackup } from "./utils";

/** Picks a file, validates it, waits for the user's confirmation and merges it into their data */
export const useImportBackup = () => {
  const scope = useDataScope();
  const client = useBackupClient();
  const queryClient = useQueryClient();
  const track = useTrackFeature();
  const [pending, setPending] = useState<BackupData | null>(null);
  const [fileError, setFileError] = useState<BackupError | null>(null);
  const [imported, setImported] = useState<ImportCounts | null>(null);

  const [progress, setProgress] = useState<BackupProgress | null>(null);
  const [isReading, setIsReading] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: BackupData) => client.importBackup(data, setProgress),
    onSettled: async () => {
      setProgress(null);
      // A failed batch import may have written part of it
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.categories(scope) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.habits(scope) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.logs(scope) }),
      ]);
    },
  });

  const reset = useCallback(() => {
    setFileError(null);
    setImported(null);
    mutation.reset();
  }, [mutation]);

  /** Reads and validates the file; nothing is written until `confirm` */
  const selectFile = useCallback(
    async (file: File) => {
      reset();
      setPending(null);
      let text: string;
      setIsReading(true);
      try {
        text = await readFileText(file);
      } catch {
        setFileError({ code: "notJson" });
        return;
      } finally {
        setIsReading(false);
      }
      const result = parseBackup(text);
      if (result.ok) setPending(result.data);
      else setFileError(result.error);
    },
    [reset]
  );

  const cancel = useCallback(() => setPending(null), []);

  const confirm = useCallback(() => {
    if (!pending) return;
    const data = pending;
    mutation.mutate(data, {
      onSuccess: () => {
        setImported(countBackup(data));
        track("data.import");
        setPending(null);
      },
    });
  }, [mutation, pending, track]);

  const state: ImportBackupState = {
    pending,
    fileError,
    importFailed: mutation.isError,
    imported,
    isImporting: mutation.isPending,
    isReading,
    progress,
  };

  return { ...state, selectFile, confirm, cancel };
};
