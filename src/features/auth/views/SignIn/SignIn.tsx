import { Navigate } from "react-router";
import { Button } from "../../../../shared/components";
import { AppRoute } from "../../../../shared/utils/routes";
import { AuthField, AuthForm, AuthLink } from "../../components";
import { SIGN_IN_TEXT } from "./constants";
import { useSignIn } from "./useSignIn";
import "./styles.css";

const SignIn = () => {
  const { values, errors, formError, isSubmitting, isAuthenticated, handleChange, handleSubmit } =
    useSignIn();

  if (isAuthenticated) {
    return <Navigate to={AppRoute.Home} replace />;
  }

  return (
    <AuthForm
      title={SIGN_IN_TEXT.title}
      onSubmit={(event) => void handleSubmit(event)}
      error={formError}
      actions={
        <Button type="submit" variant="filled" color="primary" disabled={isSubmitting}>
          {isSubmitting ? SIGN_IN_TEXT.submitting : SIGN_IN_TEXT.submit}
        </Button>
      }
      footer={
        <p className="sign-in__helper">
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
      <AuthField
        name="password"
        type="password"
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
