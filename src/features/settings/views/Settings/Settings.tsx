import { useTranslation } from "react-i18next";
import {
  AccountSettings,
  AppearanceSettings,
  LanguageSettings,
  WeekStartSettings,
} from "@/features/settings/components";
import "./styles.css";

/** Settings: account, appearance, language and first day of the week */
const Settings = () => {
  const { t } = useTranslation();

  return (
    <div className="settings-view">
      <h1 className="settings-view__title">{t("settings.title")}</h1>
      <AccountSettings />
      <AppearanceSettings />
      <LanguageSettings />
      <WeekStartSettings />
    </div>
  );
};

export default Settings;
