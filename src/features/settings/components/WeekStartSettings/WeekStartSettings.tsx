import { useTranslation } from "react-i18next";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { WeekStart } from "@/features/habits/models";
import { OptionGroup } from "@/features/settings/components/OptionGroup";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import { useWeekStart } from "@/features/settings/providers/WeekStart";

/** First day of the week: Sunday or Monday */
const WeekStartSettings = () => {
  const { t } = useTranslation();
  const { weekStart, setWeekStart } = useWeekStart();
  const track = useTrackFeature();

  const options: { value: WeekStart; label: string }[] = [
    { value: WeekStart.Sunday, label: t("settings.weekStart.sunday") },
    { value: WeekStart.Monday, label: t("settings.weekStart.monday") },
  ];

  return (
    <SettingsSection title={t("settings.weekStart.title")}>
      <OptionGroup
        label={t("settings.weekStart.label")}
        options={options}
        value={weekStart}
        onChange={(next) => {
          setWeekStart(next);
          track("settings.change_week_start");
        }}
      />
    </SettingsSection>
  );
};

export default WeekStartSettings;
