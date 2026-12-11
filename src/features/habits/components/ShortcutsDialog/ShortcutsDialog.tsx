import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Dialog } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { SHORTCUT_LIST } from "@/features/habits/hooks";
import type { ShortcutsDialogProps } from "./types";
import "./styles.css";

/** The keyboard shortcuts of Today */
const ShortcutsDialog = ({ open, onClose }: ShortcutsDialogProps) => {
  const { t } = useTranslation("habits");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("shortcuts.title")}
      closeLabel={t("actions.close")}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
    >
      <dl className="shortcuts-dialog__list">
        {SHORTCUT_LIST.map((shortcut) => (
          <div key={shortcut.label} className="shortcuts-dialog__row">
            <dt className="shortcuts-dialog__keys">
              {shortcut.keys.map((key) => (
                <kbd key={key} className="shortcuts-dialog__key">
                  {key}
                </kbd>
              ))}
            </dt>
            <dd className="shortcuts-dialog__label">{t(`shortcuts.${shortcut.label}`)}</dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
};

export default ShortcutsDialog;
