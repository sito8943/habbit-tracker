import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog, DialogActions } from "@sito/ui";
import { useTranslation } from "react-i18next";
import type { DeleteCategoryDialogProps } from "./types";
import "./styles.css";

/** Asks before deleting a category; its habits stay without one */
const DeleteCategoryDialog = ({
  open,
  categoryName,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteCategoryDialogProps) => {
  const { t } = useTranslation("categories");

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={t("deleteDialog.title", { name: categoryName })}
      closeLabel={t("actions.close")}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <p className="delete-category-dialog__body">{t("deleteDialog.body")}</p>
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

export default DeleteCategoryDialog;
