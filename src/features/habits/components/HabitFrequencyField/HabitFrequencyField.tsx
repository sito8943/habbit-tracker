import { useId } from "react";
import { useTranslation } from "react-i18next";
import { COUNTED_FREQUENCY_LIMITS, isCountedFrequency } from "@/features/habits/hooks";
import { countWeekdays } from "@/features/habits/utils/frequency";
import { HABIT_FREQUENCIES, HabitFrequency } from "@/features/habits/models";
import { HabitField } from "@/features/habits/components/HabitField";
import { WeekdayToggles } from "@/features/habits/components/WeekdayToggles";
import type { HabitFrequencyFieldProps } from "./types";
import "./styles.css";

/** Chips to pick how often the habit repeats, plus the control the picked frequency needs */
const HabitFrequencyField = ({
  frequency,
  weekdays,
  count,
  onFrequencySelect,
  onWeekdayToggle,
  onCountChange,
}: HabitFrequencyFieldProps) => {
  const { t } = useTranslation("habits");
  const countId = useId();

  return (
    <fieldset className="habit-frequency-field">
      <legend className="habit-frequency-field__legend">{t("frequencyField.legend")}</legend>
      <div className="habit-frequency-field__chips">
        {HABIT_FREQUENCIES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === frequency}
            className={"habit-frequency-field__chip"}
            onClick={() => onFrequencySelect(option)}
          >
            {t(`frequencyField.options.${option}`)}
          </button>
        ))}
      </div>
      {frequency === HabitFrequency.Weekdays || frequency === HabitFrequency.WeekdaysMin ? (
        <WeekdayToggles mask={weekdays} onToggle={onWeekdayToggle} />
      ) : null}
      {isCountedFrequency(frequency) ? (
        <div className="habit-frequency-field__count">
          <HabitField
            id={countId}
            type="number"
            inputMode="numeric"
            label={t(`frequencyField.count.${frequency}.label`)}
            hint={t(`frequencyField.count.${frequency}.hint`, COUNTED_FREQUENCY_LIMITS[frequency])}
            min={COUNTED_FREQUENCY_LIMITS[frequency].min}
            max={
              frequency === HabitFrequency.WeekdaysMin
                ? Math.max(1, countWeekdays(weekdays))
                : COUNTED_FREQUENCY_LIMITS[frequency].max
            }
            step={1}
            value={count}
            onValueChange={onCountChange}
          />
        </div>
      ) : null}
    </fieldset>
  );
};

export default HabitFrequencyField;
