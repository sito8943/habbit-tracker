import { faFileExport, faFileImport } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRef, type ChangeEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import { ImportBackupDialog } from "@/features/backup/components";
import { useExportBackup, useImportBackup } from "@/features/backup/hooks";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import "./styles.css";

/** Export the habits, logs and categories to a JSON file, or merge such a file back in */
const DataSettings = () => {
  const { t } = useTranslation();
  const fileInput = useRef<HTMLInputElement>(null);
  const exporter = useExportBackup();
  const importer = useImportBackup();

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Let the same file be picked again later
    event.target.value = "";
    exporter.reset();
    if (file) void importer.selectFile(file);
  };

  const { fileError, imported, importFailed } = importer;

  return (
    <SettingsSection title={t("settings.data.title")}>
      <p className="data-settings__hint">{t("settings.data.hint")}</p>
      <div className="data-settings__actions">
        <Button
          variant="outlined"
          onClick={() => {
            importer.cancel();
            exporter.mutate();
          }}
          disabled={exporter.isPending}
        >
          <FontAwesomeIcon icon={faFileExport} fixedWidth aria-hidden="true" />
          {t("settings.data.export")}
        </Button>
        <Button variant="outlined" onClick={() => fileInput.current?.click()}>
          <FontAwesomeIcon icon={faFileImport} fixedWidth aria-hidden="true" />
          {t("settings.data.import")}
        </Button>
        <input
          ref={fileInput}
          className="data-settings__file"
          type="file"
          accept=".json,application/json"
          aria-label={t("settings.data.fileLabel")}
          tabIndex={-1}
          onChange={onFileChange}
        />
      </div>
      {exporter.isSuccess && (
        <Notice tone="success">{t("settings.data.exported", { file: exporter.data })}</Notice>
      )}
      {exporter.isError && (
        <Notice tone="error" role="alert">
          {t("settings.data.exportError")}
        </Notice>
      )}
      {fileError && (
        <Notice tone="error" role="alert">
          {t(`settings.data.errors.${fileError.code}`, { version: fileError.detail })}
          {fileError.code === "shape" && fileError.detail ? ` (${fileError.detail})` : ""}
        </Notice>
      )}
      {importFailed && (
        <Notice tone="error" role="alert">
          {t("settings.data.importError")}
        </Notice>
      )}
      {imported && (
        <Notice tone="success">
          {t("settings.data.imported", {
            habits: imported.habits,
            logs: imported.logs,
            categories: imported.categories,
          })}
        </Notice>
      )}
      {importer.pending && (
        <ImportBackupDialog
          open
          counts={{
            habits: importer.pending.habits.length,
            logs: importer.pending.logs.length,
            categories: importer.pending.categories.length,
          }}
          isImporting={importer.isImporting}
          onCancel={importer.cancel}
          onConfirm={importer.confirm}
        />
      )}
    </SettingsSection>
  );
};

export default DataSettings;
