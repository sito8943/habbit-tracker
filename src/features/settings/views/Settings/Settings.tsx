import { useTranslation } from "react-i18next";
import {
  AccountSettings,
  AppearanceSettings,
  LanguageSettings,
} from "@/features/settings/components";
import "./styles.css";

/** Settings: account, appearance and language */
const Settings = () => {
  const { t } = useTranslation();

  return (
    <div className="settings-view">
      <h1 className="settings-view__title">{t("settings.title")}</h1>
      <AccountSettings />
      <AppearanceSettings />
      <LanguageSettings />
    </div>
  );
};

export default Settings;
