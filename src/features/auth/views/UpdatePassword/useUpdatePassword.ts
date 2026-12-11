import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { isHttpError } from "@sito/app-core";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useApiManager } from "@/shared/providers/Api";
import { AppRoute } from "@/shared/utils/routes";
import { getAuthErrorMessage } from "@/features/auth/utils";
import { SIGN_OUT_DELAY_MS } from "./constants";
import type { UpdatePasswordFormErrors, UpdatePasswordFormValues } from "./types";
import { getResetPasswordRequest, validateUpdatePassword } from "./utils";

const INITIAL_VALUES: UpdatePasswordFormValues = { password: "", confirmPassword: "" };

export const useUpdatePassword = () => {
  const { t } = useTranslation("auth");
  const { user } = useApiManager();
  const track = useTrackFeature();
  const navigate = useNavigate();
  const { hash, search } = useLocation();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState<UpdatePasswordFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Leave the screen after the success message
  useEffect(() => {
    if (!isDone) return;
    const timeout = setTimeout(() => navigate(AppRoute.SignOut), SIGN_OUT_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [isDone, navigate]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateUpdatePassword(values, t);
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const request = getResetPasswordRequest(hash, search, values.password);
    if (!request) {
      setFormError(t("errors.invalidRecoveryLink"));
      return;
    }

    setIsSubmitting(true);
    try {
      await user.resetPassword(request);
      setIsDone(true);
      track("auth.update_password");
    } catch (error) {
      setFormError(
        isHttpError(error, 401) ? t("errors.invalidRecoveryLink") : getAuthErrorMessage(error, t)
      );
      setIsSubmitting(false);
    }
  };

  return { values, errors, formError, isDone, isSubmitting, handleChange, handleSubmit };
};
