import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@sito/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AuthField } from "@/features/auth/components/AuthField";
import type { PasswordFieldProps } from "./types";

/** Password input with a show/hide button. */
const PasswordField = (props: PasswordFieldProps) => {
  const { t } = useTranslation("auth");
  const [visible, setVisible] = useState(false);

  return (
    <AuthField
      {...props}
      type={visible ? "text" : "password"}
      endAdornment={
        <IconButton
          type="button"
          size="md"
          aria-label={visible ? t("fields.hidePassword") : t("fields.showPassword")}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          icon={<FontAwesomeIcon icon={visible ? faEyeSlash : faEye} />}
          iconKey={visible ? "hide" : "show"}
        />
      }
    />
  );
};

export default PasswordField;
