import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, NavLink } from "react-router";
import { FLUID_HIGHLIGHT_CLASS, fluidItem, useFluidHover } from "../../hooks/useFluidHover";
import { AppRoute } from "../../utils/routes";
import { APP_NAME } from "../Logo/constants";
import { LogoMark } from "../LogoMark";
import { SidebarAccount } from "../SidebarAccount";
import { SECTION_LINKS, SECTIONS_RUN, SIDEBAR_TEXT } from "./constants";
import type { SidebarProps } from "./types";
import "./styles.css";

/**
 * Brand, the sections and, at the bottom, the account. One highlight glides between the links
 * on hover (`useFluidHover`). `onNavigate` closes the mobile drawer.
 */
const Sidebar = ({ onNavigate }: SidebarProps) => {
  const fluid = useFluidHover<HTMLDivElement>();

  return (
    <div ref={fluid.containerRef} {...fluid.handlers} className="sidebar">
      <div ref={fluid.highlightRef} aria-hidden="true" className={FLUID_HIGHLIGHT_CLASS} />
      <Link
        to={AppRoute.Home}
        onClick={onNavigate}
        className="sidebar__brand"
        aria-label={SIDEBAR_TEXT.home}
      >
        <LogoMark className="sidebar__mark" />
        <span className="sidebar__name">{APP_NAME}</span>
      </Link>
      <nav className="sidebar__nav" aria-label={SIDEBAR_TEXT.ariaLabel}>
        <h2 className="sidebar__heading">{SIDEBAR_TEXT.heading}</h2>
        {SECTION_LINKS.map(({ label, to, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            {...fluidItem(SECTIONS_RUN)}
            className="sidebar__link"
          >
            <FontAwesomeIcon icon={icon} fixedWidth />
            {label}
          </NavLink>
        ))}
      </nav>
      <SidebarAccount onNavigate={onNavigate} />
    </div>
  );
};

export default Sidebar;
