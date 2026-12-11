import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogActions } from "@sito/ui";
import { useServiceWorkerUpdate } from "./useServiceWorkerUpdate";
import "./styles.css";

/** Asks the user to reload when a new version of the app is installed in the background. */
export const UpdateDialog = () => {
  const { t } = useTranslation();
  const { needRefresh, updating, dismissUpdate, applyUpdate } = useServiceWorkerUpdate();

  return (
    <Dialog
      open={needRefresh}
      onClose={dismissUpdate}
      title={t("pwaUpdate.title")}
      closeLabel={t("pwaUpdate.close")}
      closeIcon={<FontAwesomeIcon icon={faXmark} />}
      closeOnBackdropClick={!updating}
      closeOnEscape={!updating}
      showCloseButton={!updating}
    >
      <p className="update-dialog__body">{t("pwaUpdate.description")}</p>
      <DialogActions
        alignEnd
        primaryText={t("pwaUpdate.update")}
        cancelText={t("pwaUpdate.later")}
        onPrimaryClick={() => void applyUpdate()}
        onCancel={dismissUpdate}
        isLoading={updating}
        disabled={updating}
        primaryProps={{ color: "primary", variant: "submit" }}
      />
    </Dialog>
  );
};
