import { Navigate } from "react-router";
import { Button } from "../../../../shared/components";
import { AppRoute } from "../../../../shared/utils/routes";
import { AuthField, AuthForm, AuthLink, PasswordField } from "../../components";
import { SIGN_IN_TEXT } from "./constants";
import { useSignIn } from "./useSignIn";
import "./styles.css";

const SignIn = () => {
  const {
    values,
    errors,
    formError,
    isSubmitting,
    hasAccess,
    continueAsGuest,
    handleChange,
    handleSubmit,
  } = useSignIn();

  if (hasAccess) {
    return <Navigate to={AppRoute.Home} replace />;
  }

  return (
    <AuthForm
      title={SIGN_IN_TEXT.title}
      onSubmit={(event) => void handleSubmit(event)}
      error={formError}
      actions={
        <div className="sign-in__cta">
          <Button type="submit" variant="filled" color="primary" disabled={isSubmitting}>
            {isSubmitting ? SIGN_IN_TEXT.submitting : SIGN_IN_TEXT.submit}
          </Button>
          <Button variant="outlined" disabled={isSubmitting} onClick={continueAsGuest}>
            {SIGN_IN_TEXT.guest}
          </Button>
        </div>
      }
      footer={
        <p>
          {SIGN_IN_TEXT.recoveryQuestion}{" "}
          <AuthLink to={AppRoute.Recovery}>{SIGN_IN_TEXT.recoveryLink}</AuthLink>
        </p>
      }
    >
      <AuthField
        name="email"
        type="email"
        autoComplete="email"
        label={SIGN_IN_TEXT.email}
        value={values.email}
        onChange={handleChange}
        error={errors.email}
        disabled={isSubmitting}
      />
      <PasswordField
        name="password"
        autoComplete="current-password"
        label={SIGN_IN_TEXT.password}
        value={values.password}
        onChange={handleChange}
        error={errors.password}
        disabled={isSubmitting}
      />
      <label className="sign-in__remember">
        <input
          name="rememberMe"
          type="checkbox"
          checked={values.rememberMe}
          onChange={handleChange}
          disabled={isSubmitting}
        />
        {SIGN_IN_TEXT.rememberMe}
      </label>
    </AuthForm>
  );
};

export default SignIn;
