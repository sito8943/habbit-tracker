import { faRotateRight, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { LoadStatus } from "@sito/ui";
import type { DataStatusProps } from "./types";
import "./styles.css";

/** The box of a query's first answer: skeleton while it loads, the failure with Retry and error ID */
const DataStatus = ({
  status,
  loadingLabel,
  skeleton,
  message,
  onRetry,
  errorId,
  className,
}: DataStatusProps) => {
  const { t } = useTranslation();

  return (
    <LoadStatus
      className={clsx("data-status", className)}
      status={status}
      loadingLabel={loadingLabel}
      skeleton={skeleton}
      message={message}
      icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
      retryLabel={t("loadStatus.retry")}
      retryIcon={<FontAwesomeIcon icon={faRotateRight} />}
      onRetry={onRetry}
      errorId={errorId}
      errorIdLabel={t("loadStatus.errorId")}
      copyLabel={t("loadStatus.copy")}
      copiedLabel={t("loadStatus.copied")}
      copyFailedLabel={t("loadStatus.copyFailed")}
    />
  );
};

export default DataStatus;
