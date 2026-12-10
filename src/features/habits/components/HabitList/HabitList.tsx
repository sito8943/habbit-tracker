import { faFire, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useHabitList } from "@/features/habits/hooks";
import { CategoryChip } from "@/features/categories/components/CategoryChip";
import { Notice } from "@/shared/components/Notice";
import { HabitCheck } from "@/features/habits/components/HabitCheck";
import { HabitTile } from "@/features/habits/components/HabitTile";
import "./styles.css";

/** Habits of the selected day: pick one to see it in the side card, check it to log the day */
const HabitList = () => {
  const { t } = useTranslation("habits");
  const { items, isEmpty, error, isSyncing, onToggle, onSelect } = useHabitList();

  if (isEmpty) {
    return (
      <div className="habit-list__empty">
        <p className="habit-list__empty-title">{t("list.empty")}</p>
        <p className="habit-list__empty-hint">{t("list.emptyHint")}</p>
      </div>
    );
  }

  return (
    <section className="habit-list" aria-label={t("list.ariaLabel")}>
      {error ? (
        <Notice role="alert" tone="error">
          {error.message}
        </Notice>
      ) : null}
      <ul className="habit-list__items">
        {items.map((habit) => (
          <li
            key={habit.id}
            className={clsx("habit-row", { "habit-row--selected": habit.selected })}
            style={habit.style}
          >
            <HabitTile name={habit.name} icon={habit.icon} />
            <button
              type="button"
              className="habit-row__body"
              aria-pressed={habit.selected}
              onClick={() => onSelect(habit.id)}
            >
              <span className="habit-row__name">{habit.name}</span>
              <span className="habit-row__sub">
                {habit.time ? <span>{habit.time}</span> : null}
                {habit.category ? (
                  <CategoryChip
                    name={habit.category.name}
                    icon={habit.category.icon}
                    color={habit.category.color}
                  />
                ) : null}
                <span className="habit-row__streak">
                  {habit.isQuit ? (
                    <FontAwesomeIcon icon={faShieldHalved} />
                  ) : habit.streak > 0 ? (
                    <FontAwesomeIcon icon={faFire} />
                  ) : null}
                  {habit.streakLabel}
                </span>
              </span>
            </button>
            <HabitCheck
              checked={habit.logged}
              relapse={habit.isQuit}
              label={habit.checkLabel}
              disabled={isSyncing}
              onToggle={() => onToggle(habit.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default HabitList;
