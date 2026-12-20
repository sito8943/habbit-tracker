import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { NoticeProps } from "./types";
import { cx } from "./utils";
import { noticeToneClasses, noticeToneIcons } from "./constants";
import "./styles.css";

const Notice = ({ children, tone = "neutral", role = "status", className }: NoticeProps) => {
  const icon = noticeToneIcons[tone];

  return (
    <p role={role} className={cx("notice", noticeToneClasses[tone], className)}>
      {icon ? <FontAwesomeIcon icon={icon} className="notice__icon" aria-hidden="true" /> : null}
      {children}
    </p>
  );
};

export default Notice;
