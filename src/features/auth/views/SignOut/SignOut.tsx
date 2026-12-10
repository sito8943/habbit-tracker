import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AppRoute } from "@/shared/utils/routes";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import "./styles.css";

const SignOut = () => {
  const { t } = useTranslation("auth");
  const { signOut } = useAccount();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    void signOut().finally(() => {
      if (!cancelled) navigate(AppRoute.Auth, { replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [signOut, navigate]);

  return <p className="sign-out__label">{t("signOut.signingOut")}</p>;
};

export default SignOut;
