import { useId } from "react";
import type { AuthFieldProps } from "./types";
import "./styles.css";

const AuthField = ({ label, error, ...inputProps }: AuthFieldProps) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="auth-field">
      <label htmlFor={id} className="auth-field__label">
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        className="auth-field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} role="alert" className="auth-field__error">
          {error}
        </p>
      )}
    </div>
  );
};

export default AuthField;
