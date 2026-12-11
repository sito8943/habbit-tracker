import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { CategoryChip } from "@/features/categories/components/CategoryChip";
import { HabitView, useHabitList, type HabitListItemViewModel } from "@/features/habits/hooks";
import { HabitCard } from "@/features/habits/components/HabitCard";
import { HabitListOptions } from "@/features/habits/components/HabitListOptions";
import { HabitViewToggle } from "@/features/habits/components/HabitViewToggle";
import { Notice } from "@/shared/components/Notice";
import HabitRow from "./HabitRow";
import "./styles.css";

/** Habits of the selected day: pick one to see it in the side card, check it to log the day */
const HabitList = () => {
  const { t } = useTranslation("habits");
  const {
    groups,
    isGrouped,
    others,
    isEmpty,
    emptyReason,
    options,
    onOptionsChange,
    activeFilters,
    isDefaultOptions,
    categoryChoices,
    hasCategories,
    error,
    isSyncing,
    onToggle,
    onSelect,
  } = useHabitList();

  const isGrid = options.view === HabitView.Grid;

  /** The items of one section, as rows or as cards: same habits, same order */
  const renderItems = (habits: HabitListItemViewModel[], showCategory: boolean, other: boolean) => (
    <ul className={clsx("habit-list__items", { "habit-list__items--grid": isGrid })}>
      {habits.map((habit) =>
        isGrid ? (
          <HabitCard
            key={habit.id}
            habit={habit}
            other={other}
            disabled={isSyncing}
            onSelect={onSelect}
            onToggle={onToggle}
          />
        ) : (
          <HabitRow
            key={habit.id}
            habit={habit}
            showCategory={showCategory}
            other={other}
            disabled={isSyncing}
            onSelect={onSelect}
            onToggle={onToggle}
          />
        )
      )}
    </ul>
  );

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
      <div className="habit-list__head">
        <h2 className="habit-list__heading">{t("list.heading")}</h2>
        <div className="habit-list__tools">
          <HabitViewToggle
            value={options.view}
            onChange={(view) => onOptionsChange({ ...options, view })}
          />
          <HabitListOptions
            options={options}
            onChange={onOptionsChange}
            categoryChoices={categoryChoices}
            hasCategories={hasCategories}
            activeFilters={activeFilters}
            isDefault={isDefaultOptions}
          />
        </div>
      </div>
      {error ? (
        <Notice role="alert" tone="error">
          {error.message}
        </Notice>
      ) : null}
      {emptyReason ? <p className="habit-list__nothing">{t(`list.${emptyReason}`)}</p> : null}
      {groups.map((group) => (
        <div key={group.category?.id ?? "none"} className="habit-list__group">
          {isGrouped ? (
            <div className="habit-list__group-head">
              {group.category ? (
                <CategoryChip
                  name={group.category.name}
                  icon={group.category.icon}
                  color={group.category.color}
                />
              ) : (
                <span className="habit-list__group-name">{t("listOptions.noCategory")}</span>
              )}
              <span className="habit-list__group-count">
                {group.rows.filter((habit) => habit.done).length}/{group.rows.length}
              </span>
            </div>
          ) : null}
          {renderItems(group.rows, !isGrouped, false)}
        </div>
      ))}
      {others.length > 0 ? (
        <div className="habit-list__group">
          <h3 className="habit-list__heading">{t("list.others")}</h3>
          {renderItems(others, true, true)}
        </div>
      ) : null}
    </section>
  );
};

export default HabitList;
