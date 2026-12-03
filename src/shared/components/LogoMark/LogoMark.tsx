import { LOGO_MARK_PATH, LOGO_MARK_VIEWBOX } from "./constants";
import type { LogoMarkProps } from "./types";

/** The FocusHabit glyph; takes the current text color. */
const LogoMark = ({ className }: LogoMarkProps) => (
  <svg className={className} viewBox={LOGO_MARK_VIEWBOX} aria-hidden="true" focusable="false">
    <path fill="currentColor" d={LOGO_MARK_PATH} />
  </svg>
);

export default LogoMark;
