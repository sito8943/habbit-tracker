import { useTranslation } from "react-i18next";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { isHttpError } from "@sito/app-core";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import { getAuthErrorMessage } from "@/features/auth/utils";
import { SIGN_IN_INITIAL_VALUES } from "./constants";
import type { SignInFormErrors, SignInFormValues } from "./types";
import { validateSignIn } from "./utils";

export const useSignIn = () => {
  const { t } = useTranslation("auth");
  const { hasAccess, signIn, continueAsGuest: enterGuestMode } = useAccount();
  const track = useTrackFeature();
  const [values, setValues] = useState<SignInFormValues>(SIGN_IN_INITIAL_VALUES);
  const [errors, setErrors] = useState<SignInFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const continueAsGuest = () => {
    enterGuestMode();
    track("auth.continue_as_guest");
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, type, value, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateSignIn(values, t);
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await signIn(values.email.trim(), values.password, values.rememberMe);
      track("auth.sign_in");
    } catch (error) {
      if (isHttpError(error, 401)) {
        setErrors({ password: t("errors.invalidCredentials") });
      } else if (isHttpError(error, 404)) {
        setErrors({ email: t("errors.userNotFound") });
      } else {
        setFormError(getAuthErrorMessage(error, t));
      }
      setIsSubmitting(false);
    }
  };

  return {
    values,
    errors,
    formError,
    isSubmitting,
    hasAccess,
    continueAsGuest,
    handleChange,
    handleSubmit,
  };
};
