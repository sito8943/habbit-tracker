import { Notice } from "../../../../shared/components";
import type { AuthFormProps } from "./types";
import "./styles.css";

const AuthForm = ({
  title,
  onSubmit,
  children,
  actions,
  footer,
  error,
  success,
}: AuthFormProps) => {
  return (
    <section className="auth-form">
      <h2 className="auth-form__title">{title}</h2>
      <form className="auth-form__form" onSubmit={onSubmit} noValidate>
        {children}
        {error && (
          <Notice tone="error" role="alert" className="auth-form__notice">
            {error}
          </Notice>
        )}
        {success && (
          <Notice tone="success" className="auth-form__notice">
            {success}
          </Notice>
        )}
        <div className="auth-form__actions">{actions}</div>
      </form>
      {footer && <div className="auth-form__footer">{footer}</div>}
    </section>
  );
};

export default AuthForm;
