import { Button } from "../../../../shared/components";
import { AppRoute } from "../../../../shared/utils/routes";
import { AuthField, AuthForm, AuthLink } from "../../components";
import { RECOVERY_TEXT } from "./constants";
import { useRecovery } from "./useRecovery";

const Recovery = () => {
  const { email, emailError, formError, isSent, isSubmitting, handleChange, handleSubmit } =
    useRecovery();

  return (
    <AuthForm
      title={RECOVERY_TEXT.title}
      onSubmit={(event) => void handleSubmit(event)}
      error={formError}
      success={isSent ? RECOVERY_TEXT.sent : null}
      actions={
        <Button type="submit" variant="filled" color="primary" disabled={isSubmitting}>
          {isSubmitting ? RECOVERY_TEXT.submitting : RECOVERY_TEXT.submit}
        </Button>
      }
      footer={
        <p>
          {RECOVERY_TEXT.backQuestion}{" "}
          <AuthLink to={AppRoute.Auth}>{RECOVERY_TEXT.backLink}</AuthLink>
        </p>
      }
    >
      <AuthField
        name="email"
        type="email"
        autoComplete="email"
        label={RECOVERY_TEXT.email}
        value={email}
        onChange={handleChange}
        error={emailError}
        disabled={isSubmitting}
      />
    </AuthForm>
  );
};

export default Recovery;
