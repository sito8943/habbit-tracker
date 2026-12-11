import { useTranslation } from "react-i18next";
import { BackLink } from "@/shared/components/BackLink";
import {
  AboutSettings,
  AccountSettings,
  AppearanceSettings,
  LanguageSettings,
  WeekStartSettings,
} from "@/features/settings/components";
import "./styles.css";

/** Settings: account, appearance, language first day of the week and about */
const Settings = () => {
  const { t } = useTranslation();

  return (
    <div className="settings-view">
      <header className="settings-view__header">
        <BackLink />
        <h1 className="settings-view__title">{t("settings.title")}</h1>
      </header>
      <AccountSettings />
      <AppearanceSettings />
      <LanguageSettings />
      <WeekStartSettings />
      <AboutSettings />
    </div>
  );
};

export default Settings;
