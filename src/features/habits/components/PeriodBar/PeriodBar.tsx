import { useTranslation } from "react-i18next";
import type { CSSProperties } from "react";
import type { PeriodBarProps } from "./types";
import "./styles.css";

/** Times done so far this week or month against the target, as a thin bar tinted with `--habit-color` */
const PeriodBar = ({ period }: PeriodBarProps) => {
  const { t } = useTranslation("habits");
  const fill = { "--period-fill": `${period.percent}%` } as CSSProperties;

  return (
    <div className="period-bar">
      <div className="period-bar__head">
        <span className="period-bar__title">{t("detail.period")}</span>
        <span className="period-bar__count">{period.label}</span>
      </div>
      <div
        className="period-bar__track"
        role="progressbar"
        aria-valuenow={period.done}
        aria-valuemin={0}
        aria-valuemax={period.target}
        aria-label={t("period.ariaLabel")}
      >
        <span className="period-bar__fill" style={fill} />
      </div>
    </div>
  );
};

export default PeriodBar;
