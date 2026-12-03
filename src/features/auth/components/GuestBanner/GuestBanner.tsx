import { Link } from "react-router";
import { Notice } from "../../../../shared/components";
import { AppRoute } from "../../../../shared/utils/routes";
import { useAccount } from "../../providers/AccountProvider";
import { GUEST_BANNER_TEXT } from "./constants";
import "./styles.css";

/**
 * Tells a guest where their habits live, with a way to sign in; renders nothing otherwise
 */
const GuestBanner = () => {
  const { isGuest } = useAccount();
  if (!isGuest) return null;

  return (
    <Notice tone="info" className="guest-banner">
      {GUEST_BANNER_TEXT.message}{" "}
      <Link to={AppRoute.SignOut} className="guest-banner__link">
        {GUEST_BANNER_TEXT.action}
      </Link>
    </Notice>
  );
};

export default GuestBanner;
