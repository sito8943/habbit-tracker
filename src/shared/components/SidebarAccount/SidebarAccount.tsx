import { faArrowRightFromBracket, faArrowRightToBracket } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button, IconButton, Tooltip } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useAccount } from "../../../features/auth/providers/AccountProvider";
import { AppRoute } from "../../utils/routes";
import { Avatar } from "../Avatar";
import { LanguageToggle } from "../LanguageToggle";
import { ThemeToggle } from "../ThemeToggle";
import type { SidebarAccountProps } from "./types";
import "./styles.css";

/**
 * The sidebar's bottom item, drawn like its links (no card). Signed in: initials and email, the
 * theme switch and Sign out. A guest: a filled Sign in (it leaves guest mode; the habits stay in
 * this browser) beside the theme switch.
 */
const SidebarAccount = ({ onNavigate }: SidebarAccountProps) => {
  const { t } = useTranslation();
  const { account, isGuest } = useAccount();

  if (isGuest) {
    return (
      <section className="sidebar-account" aria-label={t("account.ariaLabel")}>
        <Button
          as={Link}
          to={AppRoute.SignOut}
          onClick={onNavigate}
          variant="submit"
          color="primary"
          className="sidebar-account__sign-in"
        >
          <FontAwesomeIcon icon={faArrowRightToBracket} fixedWidth />
          {t("account.signIn")}
        </Button>
        <LanguageToggle tooltipSide="top" />
        <ThemeToggle tooltipSide="top" />
      </section>
    );
  }

  const name = account.user?.email ?? "";

  return (
    <section className="sidebar-account" aria-label={t("account.ariaLabel")}>
      <div className="sidebar-account__main">
        <Avatar name={name} />
        <span className="sidebar-account__name">{name}</span>
      </div>
      <LanguageToggle tooltipSide="top" />
      <ThemeToggle tooltipSide="top" />
      <Tooltip label={t("account.signOut")} side="top" align="end">
        <IconButton
          as={Link}
          to={AppRoute.SignOut}
          onClick={onNavigate}
          className="sidebar-account__action"
          icon={<FontAwesomeIcon icon={faArrowRightFromBracket} />}
          aria-label={t("account.signOut")}
        />
      </Tooltip>
    </section>
  );
};

export default SidebarAccount;
