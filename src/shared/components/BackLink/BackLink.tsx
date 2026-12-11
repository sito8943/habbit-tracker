import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { AppRoute } from "@/shared/utils/routes";

/** Router key of the first entry of a session: there is nothing in-app to go back to */
const FIRST_ENTRY_KEY = "default";

/**
 * Arrow before a page title. Goes back in history when the previous entry is in the app,
 * otherwise (deep link, reload) to Today.
 */
export const BackLink = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { key } = useLocation();

  const goBack = () => {
    if (key === FIRST_ENTRY_KEY) navigate(AppRoute.Home, { replace: true });
    else navigate(-1);
  };

  return (
    <IconButton
      icon={<FontAwesomeIcon icon={faArrowLeft} />}
      onClick={goBack}
      aria-label={t("layout.back")}
    />
  );
};
