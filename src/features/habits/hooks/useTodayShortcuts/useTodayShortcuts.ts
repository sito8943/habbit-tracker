import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { getHabitRoute } from "@/shared/utils/routes";
import {
  CARD_TOGGLE_SELECTOR,
  KEY_ACTIONS,
  NO_REPEAT_ACTIONS,
  ROW_BODY_SELECTOR,
  ROW_CHECK_SELECTOR,
  ShortcutAction,
} from "./constants";
import type { UseTodayShortcutsOptions } from "./types";
import {
  getFocusedRow,
  getRowToFocus,
  getSelectedRow,
  handlesActivationNatively,
  hasOpenOverlay,
  isTypingTarget,
} from "./utils";

/**
 * Keyboard shortcuts of Today: `n` new habit, `j`/`k` or arrows move through the rows (real focus,
 * so screen readers follow), space/`x` toggle, Enter opens the details, `?` or Ctrl+/ (⌘/) shows
 * the help.
 * Ignored while typing, with ctrl/meta/alt, and while a dialog or menu is open.
 */
export const useTodayShortcuts = ({ onNewHabit, onHelp }: UseTodayShortcutsOptions): void => {
  const navigate = useNavigate();
  const track = useTrackFeature();

  useEffect(() => {
    // Space on a button clicks it on key up: swallow that one too once Today handled the key down
    let swallowSpaceUp = false;

    const rowHabitId = (row: HTMLElement | null) => {
      const id = Number(row?.dataset.habitId);
      return Number.isNaN(id) ? null : id;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      // Ctrl+/ (⌘/ on Apple): the common "show shortcuts" combo, even while typing
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key === "/") {
        if (event.repeat || hasOpenOverlay()) return;
        event.preventDefault();
        onHelp();
        track("shortcuts.use");
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.shiftKey && event.key !== "?") return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const action = KEY_ACTIONS[key];
      if (!action) return;
      if (event.repeat && NO_REPEAT_ACTIONS.includes(action)) return;
      if (isTypingTarget(event.target) || hasOpenOverlay()) return;
      const isActivation = key === " " || key === "Enter";
      if (isActivation && handlesActivationNatively(event.target)) return;

      const row = getFocusedRow() ?? getSelectedRow();

      switch (action) {
        case ShortcutAction.New:
          onNewHabit();
          break;
        case ShortcutAction.Help:
          onHelp();
          break;
        case ShortcutAction.Next:
        case ShortcutAction.Previous: {
          const next = getRowToFocus(action === ShortcutAction.Next ? 1 : -1);
          if (!next) return;
          const body = next.querySelector<HTMLElement>(ROW_BODY_SELECTOR);
          body?.focus();
          // Picking the row shows it in the side card, like clicking it. A card picks itself on
          // focus (clicking it would log the day)
          if (body && !body.matches(CARD_TOGGLE_SELECTOR)) body.click();
          break;
        }
        case ShortcutAction.Toggle: {
          const check = row?.querySelector<HTMLButtonElement>(ROW_CHECK_SELECTOR);
          if (!check) return;
          // The row's own check button, so it runs the very same handler (and respects disabled)
          check.click();
          swallowSpaceUp = key === " ";
          break;
        }
        case ShortcutAction.Details: {
          const id = rowHabitId(row);
          if (id === null) return;
          navigate(getHabitRoute(id));
          break;
        }
      }
      event.preventDefault();
      track("shortcuts.use");
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key !== " " || !swallowSpaceUp) return;
      swallowSpaceUp = false;
      event.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [navigate, onNewHabit, onHelp, track]);
};
