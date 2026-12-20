import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components";
import { AppRoute } from "@/shared/utils/routes";
import { AuthField, AuthForm, AuthLink } from "@/features/auth/components";
import { useRecovery } from "./useRecovery";

const Recovery = () => {
  const { t } = useTranslation("auth");
  const { email, emailError, formError, isSent, isSubmitting, handleChange, handleSubmit } =
    useRecovery();

  return (
    <AuthForm
      backFallback={AppRoute.Auth}
      title={t("recovery.title")}
      onSubmit={(event) => void handleSubmit(event)}
      error={formError}
      success={isSent ? t("recovery.sent") : null}
      actions={
        <Button
          type="submit"
          variant="filled"
          color="primary"
          loading={isSubmitting}
          loadingLabel={t("recovery.submitting")}
        >
          {t("recovery.submit")}
        </Button>
      }
      footer={
        <p>
          {t("recovery.backQuestion")}{" "}
          <AuthLink to={AppRoute.Auth}>{t("recovery.backLink")}</AuthLink>
        </p>
      }
    >
      <AuthField
        name="email"
        type="email"
        autoComplete="email"
        label={t("fields.email")}
        value={email}
        onChange={handleChange}
        error={emailError}
        disabled={isSubmitting}
      />
    </AuthForm>
  );
};

export default Recovery;
