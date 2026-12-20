import { useTranslation } from "react-i18next";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { AppRoute, getAbsoluteRoute } from "@/shared/utils/routes";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useApiManager } from "@/shared/providers/Api";
import { getAuthErrorMessage } from "@/features/auth/utils";

export const useRecovery = () => {
  const { t } = useTranslation("auth");
  const { user } = useApiManager();
  const track = useTrackFeature();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setFormError(null);
    setIsSent(false);
    if (!email.trim()) {
      setEmailError(t("errors.emailRequired"));
      return;
    }
    setEmailError(undefined);

    setIsSubmitting(true);
    try {
      await user.forgotPassword(email.trim(), getAbsoluteRoute(AppRoute.UpdatePassword));
      setIsSent(true);
      track("auth.recover_password");
    } catch (error) {
      setFormError(getAuthErrorMessage(error, t));
    } finally {
      setIsSubmitting(false);
    }
  };

  return { email, emailError, formError, isSent, isSubmitting, handleChange, handleSubmit };
};
