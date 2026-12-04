import { useId } from "react";
import { COUNTED_FREQUENCY_LIMITS, isCountedFrequency } from "../../hooks";
import { HabitFrequency } from "../../models";
import { HabitField } from "../HabitField";
import { WeekdayToggles } from "../WeekdayToggles";
import { COUNT_FIELD_TEXT, FREQUENCY_OPTIONS, HABIT_FREQUENCY_FIELD_TEXT } from "./constants";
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
  const countId = useId();

  return (
    <fieldset className="habit-frequency-field">
      <legend className="habit-frequency-field__legend">{HABIT_FREQUENCY_FIELD_TEXT.legend}</legend>
      <div className="habit-frequency-field__chips">
        {FREQUENCY_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === frequency}
            className={"habit-frequency-field__chip"}
            onClick={() => onFrequencySelect(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {frequency === HabitFrequency.Weekdays ? (
        <WeekdayToggles mask={weekdays} onToggle={onWeekdayToggle} />
      ) : null}
      {isCountedFrequency(frequency) ? (
        <div className="habit-frequency-field__count">
          <HabitField
            id={countId}
            type="number"
            inputMode="numeric"
            label={COUNT_FIELD_TEXT[frequency].label}
            hint={COUNT_FIELD_TEXT[frequency].hint}
            min={COUNTED_FREQUENCY_LIMITS[frequency].min}
            max={COUNTED_FREQUENCY_LIMITS[frequency].max}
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
