import { useEffect } from "react";
import { useNavigate } from "react-router";
import { AppRoute } from "../../../../shared/utils/routes";
import { useAccount } from "../../providers/AccountProvider";
import { SIGN_OUT_LABEL } from "./constants";
import "./styles.css";

const SignOut = () => {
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

  return <p className="sign-out__label">{SIGN_OUT_LABEL}</p>;
};

export default SignOut;
