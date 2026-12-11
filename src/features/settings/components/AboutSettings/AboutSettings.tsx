import { faBug, faCode } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import { ISSUES_URL, SOURCE_URL } from "./constants";
import "./styles.css";

/** App version, source and feedback links, and credits (same notes as the Android app) */
const AboutSettings = () => {
  const { t } = useTranslation();

  return (
    <SettingsSection title={t("settings.about.title")}>
      <p className="about-settings__version">
        {t("settings.about.version", { version: __APP_VERSION__ })}
      </p>
      <ul className="about-settings__links">
        <li>
          <a
            className="about-settings__link"
            href={SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FontAwesomeIcon icon={faCode} fixedWidth aria-hidden="true" />
            {t("settings.about.source")}
          </a>
        </li>
        <li>
          <a
            className="about-settings__link"
            href={ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FontAwesomeIcon icon={faBug} fixedWidth aria-hidden="true" />
            {t("settings.about.feedback")}
          </a>
        </li>
      </ul>
      <p className="about-settings__credit">{t("settings.about.iconCredit")}</p>
      <p className="about-settings__credit">{t("settings.about.fontsCredit")}</p>
    </SettingsSection>
  );
};

export default AboutSettings;
