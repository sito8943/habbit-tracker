import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog, DialogActions } from "@sito/ui";
import { useTranslation } from "react-i18next";
import type { ImportBackupDialogProps } from "./types";
import "./styles.css";

/** Asks before merging a backup file into the user's data, stating what the file holds */
const ImportBackupDialog = ({
  open,
  counts,
  isImporting,
  progressText,
  onCancel,
  onConfirm,
}: ImportBackupDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={t("settings.data.dialog.title")}
      closeLabel={t("settings.data.dialog.close")}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <p className="import-backup-dialog__body">{t("settings.data.dialog.body")}</p>
      <ul className="import-backup-dialog__counts">
        <li>{t("settings.data.dialog.habits", { n: counts.habits })}</li>
        <li>{t("settings.data.dialog.logs", { n: counts.logs })}</li>
        <li>{t("settings.data.dialog.categories", { n: counts.categories })}</li>
      </ul>
      {isImporting && progressText ? (
        <p role="status" className="import-backup-dialog__progress">
          {progressText}
        </p>
      ) : null}
      <DialogActions
        alignEnd
        primaryText={
          isImporting ? t("settings.data.dialog.importing") : t("settings.data.dialog.confirm")
        }
        cancelText={t("settings.data.dialog.cancel")}
        onPrimaryClick={onConfirm}
        onCancel={onCancel}
        disabled={isImporting}
      />
    </Dialog>
  );
};

export default ImportBackupDialog;
