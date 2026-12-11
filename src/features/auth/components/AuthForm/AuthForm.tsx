import { BackLink } from "@/shared/components/BackLink";
import { Logo, Notice } from "@/shared/components";
import type { AuthFormProps } from "./types";
import "./styles.css";

/** Auth screen: logo, title, fields, helper links and actions, revealed in steps. */
const AuthForm = ({
  title,
  backFallback,
  onSubmit,
  children,
  actions,
  footer,
  error,
  success,
}: AuthFormProps) => {
  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <div className="auth-form__header auth-form__block">
        <Logo />
        <div className="auth-form__heading">
          {backFallback && <BackLink fallback={backFallback} />}
          <h1 className="auth-form__title">{title}</h1>
        </div>
      </div>
      <div className="auth-form__content auth-form__block">
        <div className="auth-form__fields">{children}</div>
        {footer && <div className="auth-form__footer">{footer}</div>}
        {error && (
          <Notice tone="error" role="alert">
            {error}
          </Notice>
        )}
        {success && <Notice tone="success">{success}</Notice>}
      </div>
      <div className="auth-form__actions auth-form__block">{actions}</div>
    </form>
  );
};

export default AuthForm;
