import { faLanguage } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton, Tooltip } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { LANGUAGE_NAMES } from "./constants";
import type { LanguageToggleProps } from "./types";
import { getNextLanguage, toAppLanguage } from "./utils";

/** Switches the app language to the next one; the label names the language it will switch to */
const LanguageToggle = ({ tooltipSide = "bottom" }: LanguageToggleProps) => {
  const { t, i18n } = useTranslation();
  const track = useTrackFeature();
  const current = toAppLanguage(i18n.resolvedLanguage);
  const next = getNextLanguage(current);
  const label = t("language.switchTo", { language: LANGUAGE_NAMES[next] });

  return (
    <Tooltip label={label} side={tooltipSide}>
      <IconButton
        color="secondary"
        aria-label={label}
        onClick={() => {
          void i18n.changeLanguage(next);
          track("settings.change_language");
        }}
        icon={<FontAwesomeIcon icon={faLanguage} />}
      />
    </Tooltip>
  );
};

export default LanguageToggle;
