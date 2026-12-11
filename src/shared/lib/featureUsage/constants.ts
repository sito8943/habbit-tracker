/** App id in sito-feature-usage (the Android app uses `focus-habit-android`) */
export const FEATURE_USAGE_APP = "focus-habit";

/**
 * Catalogue sent to sito-feature-usage: every action of Focus Habit, so the ones nobody uses show
 * up. Dotted slugs, same names as Android. Actions only: there are no page views. Only these names
 * are ever sent.
 */
export const FOCUS_HABIT_FEATURES = [
  "habit.create",
  "habit.update",
  "habit.delete",
  "habit.mark_done",
  "habit.unmark",
  "habit.log_relapse",
  "habit.open_detail",
  "habit.select",
  "habit.list.sort",
  "habit.list.filter_status",
  "habit.list.filter_frequency",
  "habit.list.filter_category",
  "habit.list.group_by_category",
  "habit.list.reset",
  "view.toggle_grid",
  "today.select_day",
  "today.back_to_today",
  "today.toggle_progress_summary",
  "calendar.change_month",
  "calendar.go_today",
  "calendar.select_day",
  "category.create",
  "category.update",
  "category.delete",
  "shortcuts.open_help",
  "shortcuts.use",
  "settings.change_theme",
  "settings.toggle_theme",
  "settings.change_language",
  "settings.change_week_start",
  "data.export",
  "data.import",
  "auth.sign_in",
  "auth.continue_as_guest",
  "auth.sign_in_from_guest",
  "auth.sign_out",
  "auth.recover_password",
  "auth.update_password",
  "pwa.update_apply",
  "pwa.update_dismiss",
] as const;
