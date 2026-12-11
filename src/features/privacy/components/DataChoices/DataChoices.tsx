import { useTranslation } from "react-i18next";
import { env } from "@/config/env";
import { Button } from "@/shared/components/Button";
import { useConsent } from "@/features/privacy/providers/ConsentProvider";
import "./styles.css";

/**
 * Asks before turning on optional technologies. Accept and decline have the same weight; the
 * choice can be changed later in Settings.
 */
const DataChoices = () => {
  const { t } = useTranslation();
  const { isNoticeOpen, setAnalytics } = useConsent();

  // No endpoint (dev, tests, missing secrets): nothing is counted, so nothing to ask
  if (!env.usageUrl || !isNoticeOpen) return null;

  return (
    <section
      className="data-choices"
      role="dialog"
      aria-labelledby="data-choices-title"
      aria-describedby="data-choices-body"
    >
      <div className="data-choices__text">
        <h2 id="data-choices-title" className="data-choices__title">
          {t("privacy.notice.title")}
        </h2>
        <p id="data-choices-body" className="data-choices__body">
          {t("privacy.notice.body")}
        </p>
      </div>
      <div className="data-choices__actions">
        <Button variant="outlined" onClick={() => setAnalytics(false)}>
          {t("privacy.notice.decline")}
        </Button>
        <Button variant="outlined" onClick={() => setAnalytics(true)}>
          {t("privacy.notice.accept")}
        </Button>
      </div>
    </section>
  );
};

export default DataChoices;
