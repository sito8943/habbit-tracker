import {
  NATIVE_ACTION_SELECTOR,
  OVERLAY_SELECTOR,
  ROW_BODY_SELECTOR,
  ROW_SELECTOR,
  SELECTED_ROW_SELECTOR,
  TYPING_SELECTOR,
} from "./constants";

const asElement = (target: EventTarget | null): Element | null =>
  target instanceof Element ? target : null;

/** The key goes to a field the user is typing in */
export const isTypingTarget = (target: EventTarget | null): boolean => {
  const element = asElement(target);
  if (!element) return false;
  return (
    element.closest(TYPING_SELECTOR) !== null ||
    (element instanceof HTMLElement && element.isContentEditable)
  );
};

/** A dialog or menu is open, so Today is not the one getting the keys */
export const hasOpenOverlay = (): boolean => document.querySelector(OVERLAY_SELECTOR) !== null;

/** A button, link or checkbox that already reacts to space and Enter */
export const handlesActivationNatively = (target: EventTarget | null): boolean => {
  const element = asElement(target);
  if (!element) return false;
  if (element.closest(ROW_BODY_SELECTOR)) return false;
  return element.closest(NATIVE_ACTION_SELECTOR) !== null;
};

export const getRows = (): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>(ROW_SELECTOR));

/** The row holding the focus, if any */
export const getFocusedRow = (): HTMLElement | null =>
  document.activeElement?.closest<HTMLElement>(ROW_SELECTOR) ?? null;

export const getSelectedRow = (): HTMLElement | null =>
  document.querySelector<HTMLElement>(SELECTED_ROW_SELECTOR);

/** Focus (and pick) the row `step` away from the current one, staying inside the list */
export const getRowToFocus = (step: 1 | -1): HTMLElement | null => {
  const rows = getRows();
  if (rows.length === 0) return null;
  const focused = getFocusedRow();
  const current = rows.indexOf(focused ?? getSelectedRow() ?? rows[0]);
  // Nothing focused yet: the first press lands on the current row instead of skipping it
  if (!focused && getSelectedRow()) return rows[current];
  if (!focused) return step === 1 ? rows[0] : rows[rows.length - 1];
  return rows[Math.min(Math.max(current + step, 0), rows.length - 1)];
};
