import { faArrowRightFromBracket, faArrowRightToBracket } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button, IconButton, Tooltip } from "@sito/ui";
import { Link } from "react-router";
import { useAccount } from "../../../features/auth/providers/AccountProvider";
import { AppRoute } from "../../utils/routes";
import { Avatar } from "../Avatar";
import { ThemeToggle } from "../ThemeToggle";
import { SIDEBAR_ACCOUNT_TEXT } from "./constants";
import type { SidebarAccountProps } from "./types";
import "./styles.css";

/**
 * The sidebar's bottom item, drawn like its links (no card). Signed in: initials and email, the
 * theme switch and Sign out. A guest: a filled Sign in (it leaves guest mode; the habits stay in
 * this browser) beside the theme switch.
 */
const SidebarAccount = ({ onNavigate }: SidebarAccountProps) => {
  const { account, isGuest } = useAccount();

  if (isGuest) {
    return (
      <section className="sidebar-account" aria-label={SIDEBAR_ACCOUNT_TEXT.ariaLabel}>
        <Button
          as={Link}
          to={AppRoute.SignOut}
          onClick={onNavigate}
          variant="submit"
          color="primary"
          className="sidebar-account__sign-in"
        >
          <FontAwesomeIcon icon={faArrowRightToBracket} fixedWidth />
          {SIDEBAR_ACCOUNT_TEXT.signIn}
        </Button>
        <ThemeToggle tooltipSide="top" />
      </section>
    );
  }

  const name = account.user?.email ?? "";

  return (
    <section className="sidebar-account" aria-label={SIDEBAR_ACCOUNT_TEXT.ariaLabel}>
      <div className="sidebar-account__main">
        <Avatar name={name} />
        <span className="sidebar-account__name">{name}</span>
      </div>
      <ThemeToggle tooltipSide="top" />
      <Tooltip label={SIDEBAR_ACCOUNT_TEXT.signOut} side="top" align="end">
        <IconButton
          as={Link}
          to={AppRoute.SignOut}
          onClick={onNavigate}
          className="sidebar-account__action"
          icon={<FontAwesomeIcon icon={faArrowRightFromBracket} />}
          aria-label={SIDEBAR_ACCOUNT_TEXT.signOut}
        />
      </Tooltip>
    </section>
  );
};

export default SidebarAccount;
