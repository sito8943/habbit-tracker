import { NavLink } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import clsx from "clsx";
import { AppRoute } from "../../utils/routes";
import { NAVBAR_TEXT } from "./constants";
import "./styles.css";

const getLinkClass = ({ isActive }: { isActive: boolean }): string =>
  clsx("navbar__link", { "navbar__link--active": isActive });

const Navbar = () => {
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
        aria-label={NAVBAR_TEXT.signOut}
        title={NAVBAR_TEXT.signOut}
      >
        <FontAwesomeIcon icon={faRightFromBracket} />
      </NavLink>
    </nav>
  );
};

export default Navbar;
