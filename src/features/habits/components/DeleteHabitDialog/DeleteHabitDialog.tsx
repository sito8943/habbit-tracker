import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog, DialogActions } from "@sito/ui";
import { useTranslation } from "react-i18next";
import type { DeleteHabitDialogProps } from "./types";
import "./styles.css";

/** Asks before deleting a habit and its history */
const DeleteHabitDialog = ({
  open,
  habitName,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteHabitDialogProps) => {
  const { t } = useTranslation("habits");

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={t("deleteDialog.title", { name: habitName })}
      closeLabel={t("actions.close")}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <p className="delete-habit-dialog__body">{t("deleteDialog.body")}</p>
      <DialogActions
        alignEnd
        primaryText={isDeleting ? t("actions.deleting") : t("deleteDialog.confirm")}
        cancelText={t("actions.cancel")}
        onPrimaryClick={onConfirm}
        onCancel={onCancel}
        disabled={isDeleting}
        primaryProps={{ color: "error" }}
      />
    </Dialog>
  );
};

export default DeleteHabitDialog;
