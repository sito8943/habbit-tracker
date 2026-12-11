import { useTranslation } from "react-i18next";
import { CategoryChip } from "@/features/categories/components/CategoryChip";
import { useHabitList } from "@/features/habits/hooks";
import { HabitListOptions } from "@/features/habits/components/HabitListOptions";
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
        <HabitListOptions
          options={options}
          onChange={onOptionsChange}
          categoryChoices={categoryChoices}
          hasCategories={hasCategories}
          activeFilters={activeFilters}
          isDefault={isDefaultOptions}
        />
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
          <ul className="habit-list__items">
            {group.rows.map((habit) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                showCategory={!isGrouped}
                other={false}
                disabled={isSyncing}
                onSelect={onSelect}
                onToggle={onToggle}
              />
            ))}
          </ul>
        </div>
      ))}
      {others.length > 0 ? (
        <div className="habit-list__group">
          <h3 className="habit-list__heading">{t("list.others")}</h3>
          <ul className="habit-list__items">
            {others.map((habit) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                showCategory
                other
                disabled={isSyncing}
                onSelect={onSelect}
                onToggle={onToggle}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
};

export default HabitList;
