import { useTranslation } from "react-i18next";
import { Navigate } from "react-router";
import { Button } from "@/shared/components";
import { AppRoute } from "@/shared/utils/routes";
import { AuthField, AuthForm, AuthLink, PasswordField } from "@/features/auth/components";
import { useSignIn } from "./useSignIn";
import "./styles.css";

const SignIn = () => {
  const { t } = useTranslation("auth");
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
      title={t("signIn.title")}
      onSubmit={(event) => void handleSubmit(event)}
      error={formError}
      actions={
        <div className="sign-in__cta">
          <Button
            type="submit"
            variant="filled"
            color="primary"
            loading={isSubmitting}
            loadingLabel={t("signIn.submitting")}
          >
            {t("signIn.submit")}
          </Button>
          <Button variant="outlined" disabled={isSubmitting} onClick={continueAsGuest}>
            {t("signIn.guest")}
          </Button>
        </div>
      }
      footer={
        <p>
          {t("signIn.recoveryQuestion")}{" "}
          <AuthLink to={AppRoute.Recovery}>{t("signIn.recoveryLink")}</AuthLink>
        </p>
      }
    >
      <AuthField
        name="email"
        type="email"
        autoComplete="email"
        label={t("fields.email")}
        value={values.email}
        onChange={handleChange}
        error={errors.email}
        disabled={isSubmitting}
      />
      <PasswordField
        name="password"
        autoComplete="current-password"
        label={t("fields.password")}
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
        {t("signIn.rememberMe")}
      </label>
    </AuthForm>
  );
};

export default SignIn;
