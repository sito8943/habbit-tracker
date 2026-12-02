import type { NoticeProps } from "./types";
import { cx } from "./utils";
import { noticeToneClasses } from "./constants";
import "./styles.css";

const Notice = ({ children, tone = "neutral", role = "status", className }: NoticeProps) => {
  return (
    <p role={role} className={cx("notice", noticeToneClasses[tone], className)}>
      {children}
    </p>
  );
};

export default Notice;
