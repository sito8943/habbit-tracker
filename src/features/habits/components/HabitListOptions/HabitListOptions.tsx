import {
  faArrowDownWideShort,
  faCircleHalfStroke,
  faLayerGroup,
  faRepeat,
  faRotateLeft,
  faSliders,
  faTag,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ContextMenu, ContextMenuItem, ContextMenuSeparator, ContextMenuSubmenu } from "@sito/ui";
import clsx from "clsx";
import { useState, type MouseEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { IconButton } from "@/shared/components/Button";
import { useTrackFeature, type FocusHabitFeature } from "@/shared/lib/featureUsage";
import {
  DEFAULT_HABIT_LIST_OPTIONS,
  FREQUENCY_KINDS,
  HABIT_SORTS,
  STATUS_FILTERS,
  toggleValue,
} from "@/features/habits/hooks";
import type { HabitListOptionsProps } from "./types";
import "./styles.css";

const MENU_GAP = 4;

/**
 * Sort, filter and group the Today list. Like mobile: sort and status pick one, frequency and
 * category pick any number (none = all), and Reset goes back to the defaults.
 */
const HabitListOptions = ({
  options,
  onChange,
  categoryChoices,
  hasCategories,
  activeFilters,
  isDefault,
}: HabitListOptionsProps) => {
  const { t } = useTranslation("habits");
  const track = useTrackFeature();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const close = () => setOpen(false);

  const toggleMenu = (event: MouseEvent<HTMLButtonElement>) => {
    if (open) {
      close();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({ x: rect.left, y: rect.bottom + MENU_GAP });
    setOpen(true);
  };

  // The menu closes on any press outside: keep the button's own press from closing it just
  // before the click reopens it
  const keepOpen = (event: PointerEvent<HTMLButtonElement>) => {
    if (open) event.stopPropagation();
  };

  const pick = (next: Partial<typeof options>, feature: FocusHabitFeature) => () => {
    onChange({ ...options, ...next });
    track(feature);
    close();
  };

  // Multiple choice: the menu stays open so several can be picked
  const change = (next: Partial<typeof options>, feature: FocusHabitFeature) => () => {
    onChange({ ...options, ...next });
    track(feature);
  };

  const reset = () => {
    onChange({ ...DEFAULT_HABIT_LIST_OPTIONS, view: options.view });
    track("habit.list.reset");
    close();
  };

  return (
    <div className="habit-list-options">
      <IconButton
        color="secondary"
        className={clsx("habit-list-options__button", {
          "habit-list-options__button--active": !isDefault,
        })}
        aria-label={
          activeFilters > 0
            ? t("listOptions.labelActive", { count: activeFilters })
            : t("listOptions.label")
        }
        aria-haspopup="menu"
        aria-expanded={open}
        onPointerDown={keepOpen}
        onClick={toggleMenu}
      >
        <FontAwesomeIcon icon={faSliders} />
      </IconButton>
      {activeFilters > 0 ? (
        <span className="habit-list-options__badge" aria-hidden="true">
          {activeFilters}
        </span>
      ) : null}
      <ContextMenu
        open={open}
        position={position}
        onClose={close}
        ariaLabel={t("listOptions.label")}
      >
        <ContextMenuSubmenu
          label={t("listOptions.sort")}
          leading={<FontAwesomeIcon icon={faArrowDownWideShort} />}
        >
          {HABIT_SORTS.map((sort) => (
            <ContextMenuItem
              key={sort}
              checked={options.sort === sort}
              onClick={pick({ sort }, "habit.list.sort")}
            >
              {t(`listOptions.sortOptions.${sort}`)}
            </ContextMenuItem>
          ))}
        </ContextMenuSubmenu>
        <ContextMenuSubmenu
          label={t("listOptions.status")}
          leading={<FontAwesomeIcon icon={faCircleHalfStroke} />}
        >
          {STATUS_FILTERS.map((status) => (
            <ContextMenuItem
              key={status}
              checked={options.status === status}
              onClick={pick({ status }, "habit.list.filter_status")}
            >
              {t(`listOptions.statusOptions.${status}`)}
            </ContextMenuItem>
          ))}
        </ContextMenuSubmenu>
        <ContextMenuSubmenu
          label={t("listOptions.frequency")}
          leading={<FontAwesomeIcon icon={faRepeat} />}
        >
          {FREQUENCY_KINDS.map((kind) => (
            <ContextMenuItem
              key={kind}
              checked={options.frequencies.includes(kind)}
              onClick={change(
                { frequencies: toggleValue(options.frequencies, kind) },
                "habit.list.filter_frequency"
              )}
            >
              {t(`listOptions.frequencyOptions.${kind}`)}
            </ContextMenuItem>
          ))}
        </ContextMenuSubmenu>
        {hasCategories ? (
          <>
            <ContextMenuSubmenu
              label={t("listOptions.category")}
              leading={<FontAwesomeIcon icon={faTag} />}
            >
              {categoryChoices.map((choice) => (
                <ContextMenuItem
                  key={choice.id ?? "none"}
                  checked={options.categories.includes(choice.id)}
                  onClick={change(
                    { categories: toggleValue(options.categories, choice.id) },
                    "habit.list.filter_category"
                  )}
                >
                  {choice.category?.name ?? t("listOptions.noCategory")}
                </ContextMenuItem>
              ))}
            </ContextMenuSubmenu>
            <ContextMenuItem
              leading={<FontAwesomeIcon icon={faLayerGroup} />}
              checked={options.groupByCategory}
              onClick={change(
                { groupByCategory: !options.groupByCategory },
                "habit.list.group_by_category"
              )}
            >
              {t("listOptions.group")}
            </ContextMenuItem>
          </>
        ) : null}
        <ContextMenuSeparator />
        <ContextMenuItem
          leading={<FontAwesomeIcon icon={faRotateLeft} />}
          disabled={isDefault}
          onClick={reset}
        >
          {t("listOptions.reset")}
        </ContextMenuItem>
      </ContextMenu>
    </div>
  );
};

export default HabitListOptions;
