import clsx from "clsx";
import { useId } from "react";
import type { AuthFieldProps } from "./types";
import "./styles.css";

/** Outlined input whose label floats up when focused or filled. */
const AuthField = ({ label, error, endAdornment, ...inputProps }: AuthFieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="auth-field">
      <div className="auth-field__control">
        <input
          {...inputProps}
          id={id}
          // A blank placeholder lets CSS see an empty field (:placeholder-shown).
          placeholder=" "
          className={clsx("auth-field__input", endAdornment && "auth-field__input--adorned")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <label htmlFor={id} className="auth-field__label">
          {label}
        </label>
        {endAdornment && <span className="auth-field__adornment">{endAdornment}</span>}
      </div>
      {error && (
        <p id={errorId} role="alert" className="auth-field__error">
          {error}
        </p>
      )}
    </div>
  );
};

export default AuthField;
