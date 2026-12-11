import { useTranslation } from "react-i18next";
import { env } from "@/config/env";
import { OptionGroup } from "@/features/settings/components/OptionGroup";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import { useConsent } from "@/features/privacy/providers/ConsentProvider";
import "./styles.css";

/** Allow or withdraw anonymous usage analytics. Withdrawing is as easy as allowing and is instant. */
const PrivacySettings = () => {
  const { t } = useTranslation();
  const { analytics, setAnalytics } = useConsent();

  const options = [
    { value: "allowed", label: t("privacy.settings.allowed") },
    { value: "declined", label: t("privacy.settings.declined") },
  ];

  if (!env.usageUrl) return null;

  return (
    <SettingsSection title={t("privacy.settings.title")}>
      <p className="privacy-settings__hint">{t("privacy.settings.hint")}</p>
      <OptionGroup
        label={t("privacy.settings.label")}
        options={options}
        value={analytics ? "allowed" : "declined"}
        onChange={(value) => setAnalytics(value === "allowed")}
      />
    </SettingsSection>
  );
};

export default PrivacySettings;
