import clsx from "clsx";
import type { HabitFieldProps } from "./types";
import "./styles.css";

/** Label above a text, number or time input, with optional microcopy below */
const HabitField = ({
  id,
  label,
  hint,
  onValueChange,
  invalid = false,
  className,
  ...inputProps
}: HabitFieldProps) => {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="habit-field">
      <label htmlFor={id} className="habit-field__label">
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        className={clsx("habit-field__input", className)}
        aria-describedby={hintId}
        aria-invalid={invalid || undefined}
        onChange={(event) => onValueChange(event.target.value)}
      />
      {hint ? (
        <p id={hintId} className="habit-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default HabitField;
