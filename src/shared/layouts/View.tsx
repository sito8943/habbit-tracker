import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@sito/ui";
import { useCallback, useRef, useState } from "react";
import { Outlet } from "react-router";
import { GuestBanner } from "../../features/auth/components";
import { Sidebar } from "../components";
import { APP_NAME } from "../components/Logo/constants";
import { useOutsidePointer } from "../hooks/useOutsidePointer";
import { VIEW_TEXT } from "./constants";
import "./styles.css";

/**
 * Signed-in shell: sidebar on the left, the view on the right. Below `md` the sidebar is a
 * drawer opened from the top bar; a press outside it closes it and still reaches what it landed
 * on (no scrim to tap first).
 */
const View = () => {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const drawerRef = useRef<HTMLElement>(null);
  useOutsidePointer(drawerRef, open, close);

  return (
    <div className="view">
      <div className="view__topbar">
        <IconButton
          icon={<FontAwesomeIcon icon={faBars} />}
          onClick={() => setOpen(true)}
          aria-label={VIEW_TEXT.openMenu}
          aria-expanded={open}
        />
        <span className="view__brand">{APP_NAME}</span>
      </div>
      <aside ref={drawerRef} className="view__drawer" data-open={open}>
        <div className="view__close">
          <IconButton
            icon={<FontAwesomeIcon icon={faXmark} />}
            onClick={close}
            aria-label={VIEW_TEXT.closeMenu}
          />
        </div>
        <Sidebar onNavigate={close} />
      </aside>
      <main className="view__main">
        <GuestBanner />
        <Outlet />
      </main>
    </div>
  );
};

export default View;
