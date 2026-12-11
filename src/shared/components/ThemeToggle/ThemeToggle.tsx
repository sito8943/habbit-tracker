import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton, Tooltip } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { useTheme } from "@sito/app-core/react";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import type { ThemeToggleProps } from "./types";

const ThemeToggle = ({ tooltipSide = "bottom" }: ThemeToggleProps) => {
  const { t } = useTranslation();
  const { resolved, toggle } = useTheme();
  const track = useTrackFeature();
  const isDark = resolved === "dark";
  const label = isDark ? t("theme.toLight") : t("theme.toDark");

  return (
    <Tooltip label={label} side={tooltipSide}>
      <IconButton
        color="secondary"
        aria-label={label}
        onClick={() => {
          toggle();
          track("settings.toggle_theme");
        }}
        icon={<FontAwesomeIcon icon={isDark ? faSun : faMoon} />}
        iconKey={resolved}
      />
    </Tooltip>
  );
};

export default ThemeToggle;
