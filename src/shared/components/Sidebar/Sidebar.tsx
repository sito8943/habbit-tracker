import { faAnglesLeft, faAnglesRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import { useSidebar } from "@/shared/providers/Sidebar";
import { AppRoute } from "@/shared/utils/routes";
import { APP_NAME } from "@/shared/components/Logo/constants";
import { LogoMark } from "@/shared/components/LogoMark";
import { SIDEBAR_ITEMS } from "./constants";
import SidebarNavItem from "./SidebarNavItem";
import type { SidebarProps } from "./types";
import { getFooterItems } from "./utils";
import "./styles.css";

/**
 * Brand and collapse toggle, the sections and, pushed down, Settings and Sign out (Sign in for a
 * guest). Collapsing (md+) leaves icons only; the mobile drawer always shows labels.
 * `onNavigate` closes the mobile drawer.
 */
const Sidebar = ({ onNavigate }: SidebarProps) => {
  const { t } = useTranslation();
  const { isGuest } = useAccount();
  const { collapsed, toggle } = useSidebar();
  const toggleLabel = collapsed ? t("sidebar.expand") : t("sidebar.collapse");

  return (
    <div className="sidebar" data-collapsed={collapsed}>
      <div className="sidebar__header">
        <Link
          to={AppRoute.Home}
          onClick={onNavigate}
          className="sidebar__brand"
          aria-label={t("sidebar.home")}
        >
          <LogoMark className="sidebar__mark" />
          <span className="sidebar__name">{APP_NAME}</span>
        </Link>
        <IconButton
          className="sidebar__toggle"
          color="secondary"
          onClick={toggle}
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          icon={<FontAwesomeIcon icon={collapsed ? faAnglesRight : faAnglesLeft} />}
          iconKey={collapsed ? "expand" : "collapse"}
        />
      </div>
      <nav className="sidebar__nav" aria-label={t("sidebar.ariaLabel")}>
        {SIDEBAR_ITEMS.map((item) => (
          <SidebarNavItem key={item.id} item={item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>
      <nav className="sidebar__footer" aria-label={t("sidebar.footerAriaLabel")}>
        {getFooterItems(isGuest).map((item) => (
          <SidebarNavItem key={item.id} item={item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
