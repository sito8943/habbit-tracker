import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog, DialogActions } from "@sito/ui";
import { DELETE_HABIT_DIALOG_TEXT } from "./constants";
import type { DeleteHabitDialogProps } from "./types";
import "./styles.css";

/** Asks before deleting a habit and its history */
const DeleteHabitDialog = ({
  open,
  habitName,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteHabitDialogProps) => (
  <Dialog
    open={open}
    onClose={onCancel}
    title={DELETE_HABIT_DIALOG_TEXT.title(habitName)}
    closeLabel={DELETE_HABIT_DIALOG_TEXT.close}
    closeIcon={<FontAwesomeIcon icon={faXmark} />}
  >
    <p className="delete-habit-dialog__body">{DELETE_HABIT_DIALOG_TEXT.body}</p>
    <DialogActions
      alignEnd
      primaryText={
        isDeleting ? DELETE_HABIT_DIALOG_TEXT.deleting : DELETE_HABIT_DIALOG_TEXT.confirm
      }
      cancelText={DELETE_HABIT_DIALOG_TEXT.cancel}
      onPrimaryClick={onConfirm}
      onCancel={onCancel}
      disabled={isDeleting}
      primaryProps={{ color: "error" }}
    />
  </Dialog>
);

export default DeleteHabitDialog;
