import { useTranslation } from "react-i18next";
import type { ThemeMode } from "@sito/app-core";
import { useTheme } from "@sito/app-core/react";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { OptionGroup } from "@/features/settings/components/OptionGroup";
import { SettingsSection } from "@/features/settings/components/SettingsSection";

/** Theme: light, dark or follow the system */
const AppearanceSettings = () => {
  const { t } = useTranslation();
  const { mode, setMode } = useTheme();
  const track = useTrackFeature();

  const options: { value: ThemeMode; label: string }[] = [
    { value: "light", label: t("settings.appearance.light") },
    { value: "dark", label: t("settings.appearance.dark") },
    { value: "system", label: t("settings.appearance.system") },
  ];

  return (
    <SettingsSection title={t("settings.appearance.title")}>
      <OptionGroup
        label={t("settings.appearance.label")}
        options={options}
        value={mode}
        onChange={(next) => {
          setMode(next);
          track("settings.change_theme");
        }}
      />
    </SettingsSection>
  );
};

export default AppearanceSettings;
