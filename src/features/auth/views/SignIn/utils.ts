import type { TFunction } from "i18next";
import type { SignInFormErrors, SignInFormValues } from "./types";

/**
 * @param values - form values
 * @param t - `auth` translator
 * @returns field errors; empty when the form is valid
 */
export const validateSignIn = (
  { email, password }: SignInFormValues,
  t: TFunction<"auth">
): SignInFormErrors => {
  const errors: SignInFormErrors = {};
  if (!email.trim()) errors.email = t("errors.emailRequired");
  if (!password) errors.password = t("errors.passwordRequired");
  return errors;
};
