import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { AppRoute } from "@/shared/utils/routes";
import "./styles.css";

/** Router key of the first entry of a session: there is nothing in-app to go back to */
const FIRST_ENTRY_KEY = "default";

/** Props of {@link BackLink} */
export type BackLinkProps = {
  /** Route used when there is no in-app history. Defaults to Today */
  fallback?: string;
};

/**
 * Arrow before a page title. Goes back in history when the previous entry is in the app,
 * otherwise (deep link, reload) to `fallback`.
 */
export const BackLink = ({ fallback = AppRoute.Home }: BackLinkProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { key } = useLocation();

  const goBack = () => {
    if (key === FIRST_ENTRY_KEY) navigate(fallback, { replace: true });
    else navigate(-1);
  };

  return (
    <IconButton
      className="back-link"
      icon={<FontAwesomeIcon icon={faArrowLeft} />}
      onClick={goBack}
      aria-label={t("layout.back")}
    />
  );
};
