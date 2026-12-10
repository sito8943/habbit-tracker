import { useTranslation } from "react-i18next";
import { HABIT_KINDS } from "@/features/habits/models";
import { OptionGroup } from "@/features/settings/components/OptionGroup";
import type { HabitKindFieldProps } from "./types";
import "./styles.css";

/** Build or Quit: something to do, or something to stop (its logs are relapses) */
const HabitKindField = ({ value, onSelect }: HabitKindFieldProps) => {
  const { t } = useTranslation("habits");

  return (
    <div className="habit-kind-field">
      <span className="habit-kind-field__legend">{t("kindField.legend")}</span>
      <OptionGroup
        label={t("kindField.legend")}
        options={HABIT_KINDS.map((kind) => ({
          value: kind,
          label: t(`kindField.options.${kind}`),
        }))}
        value={value}
        onChange={onSelect}
      />
      <p className="habit-kind-field__hint">{t(`kindField.hints.${value}`)}</p>
    </div>
  );
};

export default HabitKindField;
