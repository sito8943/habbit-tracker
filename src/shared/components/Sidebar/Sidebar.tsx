import { faCalendarDays, faCircleCheck, faCircleUser } from "@fortawesome/free-solid-svg-icons";
import { faRightFromBracket, faRightToBracket } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, NavLink } from "react-router";
import { useAccount } from "../../../features/auth/providers/AccountProvider";
import { AppRoute } from "../../utils/routes";
import { APP_NAME } from "../Logo/constants";
import { LogoMark } from "../LogoMark";
import { ThemeToggle } from "../ThemeToggle";
import { SIDEBAR_TEXT } from "./constants";
import { getNavLinkClass } from "./utils";
import "./styles.css";

/** App navigation: logo, sections, and the account at the bottom (a top bar on small screens) */
const Sidebar = () => {
  const { account, isGuest } = useAccount();
  // Guests leave guest mode through the same route; their habits stay in the browser
  const exitLabel = isGuest ? SIDEBAR_TEXT.signIn : SIDEBAR_TEXT.signOut;
  const accountName = isGuest ? SIDEBAR_TEXT.guest : (account.user?.email ?? "");

  return (
    <div className="sidebar">
      <Link to={AppRoute.Home} className="sidebar__brand" aria-label={SIDEBAR_TEXT.home}>
        <LogoMark className="sidebar__mark" />
        <span className="sidebar__name">{APP_NAME}</span>
      </Link>
      <nav className="sidebar__nav" aria-label={SIDEBAR_TEXT.ariaLabel}>
        <NavLink to={AppRoute.Home} end className={getNavLinkClass}>
          <FontAwesomeIcon icon={faCircleCheck} className="sidebar__icon" />
          {SIDEBAR_TEXT.today}
        </NavLink>
        <NavLink to={AppRoute.Calendar} className={getNavLinkClass}>
          <FontAwesomeIcon icon={faCalendarDays} className="sidebar__icon" />
          {SIDEBAR_TEXT.calendar}
        </NavLink>
      </nav>
      <section className="sidebar__account" aria-label={SIDEBAR_TEXT.account}>
        <span className="sidebar__section-label">{SIDEBAR_TEXT.account}</span>
        <div className="sidebar__user">
          <FontAwesomeIcon icon={faCircleUser} className="sidebar__icon" />
          <span className="sidebar__user-text">
            <span className="sidebar__user-name">{accountName}</span>
            {isGuest ? <span className="sidebar__user-hint">{SIDEBAR_TEXT.guestHint}</span> : null}
          </span>
        </div>
        <div className="sidebar__actions">
          <Link to={AppRoute.SignOut} className="sidebar__item">
            <FontAwesomeIcon
              icon={isGuest ? faRightToBracket : faRightFromBracket}
              className="sidebar__icon"
            />
            {exitLabel}
          </Link>
          <ThemeToggle tooltipSide="top" />
        </div>
      </section>
    </div>
  );
};

export default Sidebar;
