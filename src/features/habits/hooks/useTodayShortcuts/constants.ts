import type { ShortcutDefinition } from "./types";

export const ShortcutAction = {
  New: "new",
  Next: "next",
  Previous: "previous",
  Toggle: "toggle",
  Details: "details",
  Help: "help",
} as const;

export type ShortcutAction = (typeof ShortcutAction)[keyof typeof ShortcutAction];

/** `KeyboardEvent.key` (letters in lower case) to what it does */
export const KEY_ACTIONS: Record<string, ShortcutAction> = {
  n: ShortcutAction.New,
  j: ShortcutAction.Next,
  ArrowDown: ShortcutAction.Next,
  k: ShortcutAction.Previous,
  ArrowUp: ShortcutAction.Previous,
  " ": ShortcutAction.Toggle,
  x: ShortcutAction.Toggle,
  Enter: ShortcutAction.Details,
  "?": ShortcutAction.Help,
};

/** Keys that must not repeat while held */
export const NO_REPEAT_ACTIONS: readonly ShortcutAction[] = [
  ShortcutAction.New,
  ShortcutAction.Toggle,
  ShortcutAction.Details,
  ShortcutAction.Help,
];

/** Apple keyboards use ⌘ where the others use Ctrl */
const IS_APPLE = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

/** The usual "show shortcuts" combo (Google apps, Slack, Notion), shown next to `?` */
export const HELP_COMBO = IS_APPLE ? "⌘ /" : "Ctrl /";

/** `aria-keyshortcuts` of the help button */
export const HELP_KEYSHORTCUTS = `Shift+? ${IS_APPLE ? "Meta" : "Control"}+/`;

/** What the help dialog lists: shown keys and the label under `shortcuts.*` */
export const SHORTCUT_LIST: readonly ShortcutDefinition[] = [
  { keys: ["N"], label: "new" },
  { keys: ["J", "↓"], label: "next" },
  { keys: ["K", "↑"], label: "previous" },
  { keys: ["Space", "X"], label: "toggle" },
  { keys: ["Enter"], label: "details" },
  { keys: ["?", HELP_COMBO], label: "help" },
];

/** A list row or a grid card */
export const ROW_SELECTOR = ".habit-row, .habit-card";
/** What picks the habit: the row's body button, or the card's toggle (focusing it picks it) */
export const ROW_BODY_SELECTOR = ".habit-row__body, .habit-card__toggle";
/** What logs the day: the row's check, or the card's toggle */
export const ROW_CHECK_SELECTOR = ".habit-check, .habit-card__toggle";
/** Landing on a card picks it by focus alone: clicking it would toggle it */
export const CARD_TOGGLE_SELECTOR = ".habit-card__toggle";
export const SELECTED_ROW_SELECTOR = ".habit-row--selected, .habit-card--selected";

/** Anything that captures the keyboard while it is open */
export const OVERLAY_SELECTOR = '[role="dialog"], [role="menu"], [aria-modal="true"], dialog[open]';

/** Elements that take the keys for themselves */
export const TYPING_SELECTOR =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"]';

/** Elements that act on space and Enter on their own */
export const NATIVE_ACTION_SELECTOR =
  'button, a[href], summary, [role="button"], [role="checkbox"], [role="menuitem"], [role="tab"]';
