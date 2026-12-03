import { NavLink } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket, faRightToBracket } from "@fortawesome/free-solid-svg-icons";
import clsx from "clsx";
import { useAccount } from "../../../features/auth/providers/AccountProvider";
import { AppRoute } from "../../utils/routes";
import { NAVBAR_TEXT } from "./constants";
import "./styles.css";

const getLinkClass = ({ isActive }: { isActive: boolean }): string =>
  clsx("navbar__link", { "navbar__link--active": isActive });

const Navbar = () => {
  const { isGuest } = useAccount();
  // Guests leave guest mode through the same route; their habits stay in the browser
  const exitLabel = isGuest ? NAVBAR_TEXT.signIn : NAVBAR_TEXT.signOut;

  return (
    <nav className="navbar" aria-label={NAVBAR_TEXT.ariaLabel}>
      <NavLink to={AppRoute.Home} end className={getLinkClass}>
        {NAVBAR_TEXT.today}
      </NavLink>
      <NavLink to={AppRoute.Calendar} className={getLinkClass}>
        {NAVBAR_TEXT.calendar}
      </NavLink>
      <NavLink
        to={AppRoute.SignOut}
        className={getLinkClass}
        aria-label={exitLabel}
        title={exitLabel}
      >
        <FontAwesomeIcon icon={isGuest ? faRightToBracket : faRightFromBracket} />
      </NavLink>
    </nav>
  );
};

export default Navbar;
