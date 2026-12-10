import { useTranslation } from "react-i18next";
import { Language } from "@/lang/constants";
import { LANGUAGE_NAMES } from "@/shared/components/LanguageToggle/constants";
import { toAppLanguage } from "@/shared/components/LanguageToggle/utils";
import { OptionGroup } from "@/features/settings/components/OptionGroup";
import { SettingsSection } from "@/features/settings/components/SettingsSection";

const OPTIONS = Object.values(Language).map((value) => ({ value, label: LANGUAGE_NAMES[value] }));

/** App language (each option in its own language) */
const LanguageSettings = () => {
  const { t, i18n } = useTranslation();

  return (
    <SettingsSection title={t("settings.language.title")}>
      <OptionGroup
        label={t("settings.language.label")}
        options={OPTIONS}
        value={toAppLanguage(i18n.resolvedLanguage)}
        onChange={(language) => void i18n.changeLanguage(language)}
      />
    </SettingsSection>
  );
};

export default LanguageSettings;
