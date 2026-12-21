import {
  faCheck,
  faPlus,
  faRotateRight,
  faTriangleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { EmptyState, LoadStatus, NoResults } from "@sito/ui";
import { CategoryChip } from "@/features/categories/components/CategoryChip";
import { HabitView, useHabitList, type HabitListItemViewModel } from "@/features/habits/hooks";
import { HabitCard } from "@/features/habits/components/HabitCard";
import { HabitListSkeleton } from "@/features/habits/components/HabitListSkeleton";
import { HabitListOptions } from "@/features/habits/components/HabitListOptions";
import { HabitViewToggle } from "@/features/habits/components/HabitViewToggle";
import { Button } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import HabitRow from "./HabitRow";
import type { HabitListProps } from "./types";
import "./styles.css";

/** Habits of the selected day: pick one to see it in the side card, check it to log the day */
const HabitList = ({ onNewHabit }: HabitListProps) => {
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
    isRefreshing,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    allDone,
    clearFilters,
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

  // The box tells loading and failure apart from "no habits"; the page header stays
  if (isLoading || loadError) {
    return (
      <LoadStatus
        className="habit-list__status"
        status={isLoading ? "loading" : "error"}
        loadingLabel={t("list.loading")}
        skeleton={<HabitListSkeleton view={options.view} label={t("list.loading")} />}
        message={t("list.loadFailed")}
        icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
        retryLabel={t("list.retry")}
        retryIcon={<FontAwesomeIcon icon={faRotateRight} />}
        onRetry={retry}
        errorId={loadErrorId}
        errorIdLabel={t("list.errorId")}
        copyLabel={t("list.copyErrorId")}
        copiedLabel={t("list.copiedErrorId")}
        copyFailedLabel={t("list.copyErrorIdFailed")}
      />
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        className="habit-list__empty"
        title={t("list.empty")}
        text={t("list.emptyHint")}
        action={
          <Button variant="filled" onClick={onNewHabit}>
            <FontAwesomeIcon icon={faPlus} />
            {t("list.new")}
          </Button>
        }
      />
    );
  }

  return (
    <section
      className="habit-list"
      aria-label={t("list.ariaLabel")}
      data-fetching={isRefreshing ? "true" : undefined}
    >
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
      {emptyReason === "noMatch" ? (
        <NoResults
          className="habit-list__nothing"
          message={t("list.noMatch", { count: activeFilters })}
          clearLabel={t("list.noMatchClear")}
          clearIcon={<FontAwesomeIcon icon={faXmark} />}
          onClear={clearFilters}
        />
      ) : emptyReason ? (
        <p className="habit-list__nothing">{t(`list.${emptyReason}`)}</p>
      ) : null}
      {allDone ? (
        <p className="habit-list__done">
          <FontAwesomeIcon icon={faCheck} />
          {t("list.allDone")}
        </p>
      ) : null}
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
