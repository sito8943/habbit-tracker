import { faListUl, faTableCellsLarge } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { IconButton } from "@/shared/components/Button";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { HabitView } from "@/features/habits/hooks";
import type { HabitViewToggleProps } from "./types";
import "./styles.css";

const VIEW_ICONS = {
  [HabitView.List]: faListUl,
  [HabitView.Grid]: faTableCellsLarge,
} as const;

/** Two buttons to show the habits as rows or as a grid of cards */
const HabitViewToggle = ({ value, onChange }: HabitViewToggleProps) => {
  const { t } = useTranslation("habits");
  const track = useTrackFeature();

  return (
    <div role="group" className="habit-view-toggle" aria-label={t("listView.label")}>
      {Object.values(HabitView).map((view) => (
        <IconButton
          key={view}
          color="secondary"
          className={clsx("habit-view-toggle__button", {
            "habit-view-toggle__button--active": value === view,
          })}
          aria-label={t(`listView.${view}`)}
          aria-pressed={value === view}
          onClick={() => {
            if (view === value) return;
            onChange(view);
            track("view.toggle_grid");
          }}
        >
          <FontAwesomeIcon icon={VIEW_ICONS[view]} />
        </IconButton>
      ))}
    </div>
  );
};

export default HabitViewToggle;
