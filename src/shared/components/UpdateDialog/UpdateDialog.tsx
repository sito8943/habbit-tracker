import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { Dialog, DialogActions } from "@sito/ui";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useServiceWorkerUpdate } from "./useServiceWorkerUpdate";
import "./styles.css";

/** Asks the user to reload when a new version of the app is installed in the background. */
export const UpdateDialog = () => {
  const { t } = useTranslation();
  const { needRefresh, updating, dismissUpdate, applyUpdate } = useServiceWorkerUpdate();
  const track = useTrackFeature();

  const onDismiss = () => {
    dismissUpdate();
    track("pwa.update_dismiss");
  };

  const onApply = () => {
    track("pwa.update_apply");
    void applyUpdate();
  };

  return (
    <Dialog
      open={needRefresh}
      onClose={onDismiss}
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
        onPrimaryClick={onApply}
        onCancel={onDismiss}
        isLoading={updating}
        disabled={updating}
        primaryProps={{ color: "primary", variant: "submit" }}
      />
    </Dialog>
  );
};
