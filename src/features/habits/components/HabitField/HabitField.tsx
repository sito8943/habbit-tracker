import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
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
  error,
  className,
  ...inputProps
}: HabitFieldProps) => {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="habit-field">
      <label htmlFor={id} className="habit-field__label">
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        className={clsx("habit-field__input", className)}
        aria-describedby={[errorId, hintId].filter(Boolean).join(" ") || undefined}
        aria-invalid={invalid || error !== undefined || undefined}
        onChange={(event) => onValueChange(event.target.value)}
      />
      {error ? (
        <p id={errorId} className="habit-field__error">
          <FontAwesomeIcon icon={faTriangleExclamation} />
          {error}
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="habit-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default HabitField;
