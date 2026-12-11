import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import type { SidebarNavItemProps } from "./types";

/** One row: icon and label; collapsed (md+), the label stays for assistive tech and as a title */
const SidebarNavItem = ({ item, collapsed, onNavigate }: SidebarNavItemProps) => {
  const { t } = useTranslation();
  const track = useTrackFeature();
  const label = t(item.labelKey);

  return (
    <NavLink
      to={item.route}
      end={item.end}
      onClick={() => {
        if (item.feature) track(item.feature);
        onNavigate?.();
      }}
      className="sidebar__link"
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
    >
      <FontAwesomeIcon icon={item.icon} fixedWidth className="sidebar__icon" />
      <span className="sidebar__label">{label}</span>
    </NavLink>
  );
};

export default SidebarNavItem;
