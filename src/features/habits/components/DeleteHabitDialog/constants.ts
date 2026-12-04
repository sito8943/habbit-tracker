export const DELETE_HABIT_DIALOG_TEXT = {
  title: (name: string) => `Delete “${name}”?`,
  body: "Its history will be deleted too. This can't be undone.",
  confirm: "Delete habit",
  deleting: "Deleting...",
  cancel: "Cancel",
  close: "Close",
} as const;
