import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components";
import { AppRoute } from "@/shared/utils/routes";
import { AuthForm, AuthLink, PasswordField } from "@/features/auth/components";
import { useUpdatePassword } from "./useUpdatePassword";

const UpdatePassword = () => {
  const { t } = useTranslation("auth");
  const { values, errors, formError, isDone, isSubmitting, handleChange, handleSubmit } =
    useUpdatePassword();

  return (
    <AuthForm
      backFallback={AppRoute.Auth}
      title={t("updatePassword.title")}
      onSubmit={(event) => void handleSubmit(event)}
      error={formError}
      success={isDone ? t("updatePassword.sent") : null}
      actions={
        <Button
          type="submit"
          variant="filled"
          color="primary"
          loading={isSubmitting}
          loadingLabel={t("updatePassword.submitting")}
        >
          {t("updatePassword.submit")}
        </Button>
      }
      footer={
        <p>
          {t("updatePassword.backQuestion")}{" "}
          <AuthLink to={AppRoute.Auth}>{t("updatePassword.backLink")}</AuthLink>
        </p>
      }
    >
      <PasswordField
        name="password"
        autoComplete="new-password"
        label={t("updatePassword.password")}
        value={values.password}
        onChange={handleChange}
        error={errors.password}
        disabled={isSubmitting}
      />
      <PasswordField
        name="confirmPassword"
        autoComplete="new-password"
        label={t("fields.confirmPassword")}
        value={values.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        disabled={isSubmitting}
      />
    </AuthForm>
  );
};

export default UpdatePassword;
