import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@sito/ui";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { Sidebar } from "@/shared/components";
import { APP_NAME } from "@/shared/components/Logo/constants";
import { useOutsidePointer } from "@/shared/hooks/useOutsidePointer";
import { useSidebar } from "@/shared/providers/Sidebar";
import "./styles.css";

/**
 * Signed-in shell: sidebar on the left, the view on the right. Below `md` the sidebar is a
 * drawer opened from the top bar; a press outside it closes it and still reaches what it landed
 * on (no scrim to tap first).
 */
const View = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const { collapsed } = useSidebar();
  const drawerRef = useRef<HTMLElement>(null);
  useOutsidePointer(drawerRef, open, close);

  return (
    <div className="view">
      <div className="view__topbar">
        <IconButton
          icon={<FontAwesomeIcon icon={faBars} />}
          onClick={() => setOpen(true)}
          aria-label={t("layout.openMenu")}
          aria-expanded={open}
        />
        <span className="view__brand">{APP_NAME}</span>
      </div>
      <aside ref={drawerRef} className="view__drawer" data-open={open} data-collapsed={collapsed}>
        <div className="view__close">
          <IconButton
            icon={<FontAwesomeIcon icon={faXmark} />}
            onClick={close}
            aria-label={t("layout.closeMenu")}
          />
        </div>
        <Sidebar onNavigate={close} />
      </aside>
      <main className="view__main">
        <Outlet />
      </main>
    </div>
  );
};

export default View;
