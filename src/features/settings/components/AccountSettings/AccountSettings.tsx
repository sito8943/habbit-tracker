import { Button } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Avatar } from "@/shared/components/Avatar";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { AppRoute } from "@/shared/utils/routes";
import { useAccount } from "@/features/auth/providers/AccountProvider";
import { SettingsSection } from "@/features/settings/components/SettingsSection";
import "./styles.css";

/** Signed in: avatar and email. Guest: a note and a Sign in (it leaves guest mode) */
const AccountSettings = () => {
  const { t } = useTranslation();
  const { account, isGuest } = useAccount();
  const track = useTrackFeature();
  const email = account.user?.email ?? "";

  return (
    <SettingsSection title={t("settings.account.title")}>
      {isGuest ? (
        <>
          <p className="account-settings__guest">{t("settings.account.guest")}</p>
          <Button
            as={Link}
            to={AppRoute.SignOut}
            variant="submit"
            color="primary"
            onClick={() => track("auth.sign_in_from_guest")}
          >
            {t("settings.account.signIn")}
          </Button>
        </>
      ) : (
        <div className="account-settings__user">
          <Avatar name={email} />
          <span className="account-settings__email">{email}</span>
        </div>
      )}
    </SettingsSection>
  );
};

export default AccountSettings;
