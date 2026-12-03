import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton, Tooltip } from "@sito/ui";
import { useTheme } from "../../providers/Theme";
import { THEME_TOGGLE_LABEL } from "./constants";
import type { ThemeToggleProps } from "./types";

const ThemeToggle = ({ tooltipSide = "bottom" }: ThemeToggleProps) => {
  const { resolved, toggle } = useTheme();
  const isDark = resolved === "dark";
  const label = isDark ? THEME_TOGGLE_LABEL.toLight : THEME_TOGGLE_LABEL.toDark;

  return (
    <Tooltip label={label} side={tooltipSide}>
      <IconButton
        color="secondary"
        aria-label={label}
        onClick={toggle}
        icon={<FontAwesomeIcon icon={isDark ? faSun : faMoon} />}
        iconKey={resolved}
      />
    </Tooltip>
  );
};

export default ThemeToggle;
