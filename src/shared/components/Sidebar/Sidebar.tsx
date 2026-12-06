import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router";
import { FLUID_HIGHLIGHT_CLASS, fluidItem, useFluidHover } from "../../hooks/useFluidHover";
import { AppRoute } from "../../utils/routes";
import { APP_NAME } from "../Logo/constants";
import { LogoMark } from "../LogoMark";
import { SidebarAccount } from "../SidebarAccount";
import { SECTION_LINKS, SECTIONS_RUN } from "./constants";
import type { SidebarProps } from "./types";
import "./styles.css";

/**
 * Brand, the sections and, at the bottom, the account. One highlight glides between the links
 * on hover (`useFluidHover`). `onNavigate` closes the mobile drawer.
 */
const Sidebar = ({ onNavigate }: SidebarProps) => {
  const { t } = useTranslation();
  const fluid = useFluidHover<HTMLDivElement>();

  return (
    <div ref={fluid.containerRef} {...fluid.handlers} className="sidebar">
      <div ref={fluid.highlightRef} aria-hidden="true" className={FLUID_HIGHLIGHT_CLASS} />
      <Link
        to={AppRoute.Home}
        onClick={onNavigate}
        className="sidebar__brand"
        aria-label={t("sidebar.home")}
      >
        <LogoMark className="sidebar__mark" />
        <span className="sidebar__name">{APP_NAME}</span>
      </Link>
      <nav className="sidebar__nav" aria-label={t("sidebar.ariaLabel")}>
        <h2 className="sidebar__heading">{t("sidebar.heading")}</h2>
        {SECTION_LINKS.map(({ labelKey, to, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            {...fluidItem(SECTIONS_RUN)}
            className="sidebar__link"
          >
            <FontAwesomeIcon icon={icon} fixedWidth />
            {t(labelKey)}
          </NavLink>
        ))}
      </nav>
      <SidebarAccount onNavigate={onNavigate} />
    </div>
  );
};

export default Sidebar;
