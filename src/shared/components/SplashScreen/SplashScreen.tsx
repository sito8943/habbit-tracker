import { useTranslation } from "react-i18next";
import { Logo } from "@/shared/components/Logo";
import "./styles.css";

/**
 * Full-screen logo shown while a route chunk or the session loads
 */
const SplashScreen = () => {
  const { t } = useTranslation();

  return (
    <div className="splash-screen" role="status">
      <Logo className="splash-screen__logo" />
      <span className="splash-screen__label">{t("splash.loading")}</span>
    </div>
  );
};

export default SplashScreen;
