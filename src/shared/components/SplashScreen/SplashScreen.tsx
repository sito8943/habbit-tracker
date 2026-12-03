import { Logo } from "../Logo";
import { SPLASH_SCREEN_LABEL } from "./constants";
import "./styles.css";

/**
 * Full-screen logo shown while a route chunk or the session loads
 */
const SplashScreen = () => (
  <div className="splash-screen" role="status">
    <Logo className="splash-screen__logo" />
    <span className="splash-screen__label">{SPLASH_SCREEN_LABEL}</span>
  </div>
);

export default SplashScreen;
