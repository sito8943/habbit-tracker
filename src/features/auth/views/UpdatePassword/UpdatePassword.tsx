import { Button } from "../../../../shared/components";
import { AppRoute } from "../../../../shared/utils/routes";
import { AuthField, AuthForm, AuthLink } from "../../components";
import { UPDATE_PASSWORD_TEXT } from "./constants";
import { useUpdatePassword } from "./useUpdatePassword";

const UpdatePassword = () => {
  const { values, errors, formError, isDone, isSubmitting, handleChange, handleSubmit } =
    useUpdatePassword();

  return (
    <AuthForm
      title={UPDATE_PASSWORD_TEXT.title}
      onSubmit={(event) => void handleSubmit(event)}
      error={formError}
      success={isDone ? UPDATE_PASSWORD_TEXT.sent : null}
      actions={
        <Button type="submit" variant="filled" color="primary" disabled={isSubmitting}>
          {isSubmitting ? UPDATE_PASSWORD_TEXT.submitting : UPDATE_PASSWORD_TEXT.submit}
        </Button>
      }
      footer={
        <p>
          {UPDATE_PASSWORD_TEXT.backQuestion}{" "}
          <AuthLink to={AppRoute.Auth}>{UPDATE_PASSWORD_TEXT.backLink}</AuthLink>
        </p>
      }
    >
      <AuthField
        name="password"
        type="password"
        autoComplete="new-password"
        label={UPDATE_PASSWORD_TEXT.password}
        value={values.password}
        onChange={handleChange}
        error={errors.password}
        disabled={isSubmitting}
      />
      <AuthField
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        label={UPDATE_PASSWORD_TEXT.confirmPassword}
        value={values.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        disabled={isSubmitting}
      />
    </AuthForm>
  );
};

export default UpdatePassword;
