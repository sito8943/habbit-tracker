import { AUTH_ERROR_MESSAGES } from "../../constants";
import type { SignInFormErrors, SignInFormValues } from "./types";

/**
 * @param values - form values
 * @returns field errors; empty when the form is valid
 */
export const validateSignIn = ({ email, password }: SignInFormValues): SignInFormErrors => {
  const errors: SignInFormErrors = {};
  if (!email.trim()) errors.email = AUTH_ERROR_MESSAGES.emailRequired;
  if (!password) errors.password = AUTH_ERROR_MESSAGES.passwordRequired;
  return errors;
};
