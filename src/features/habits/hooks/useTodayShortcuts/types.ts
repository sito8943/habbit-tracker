export type UseTodayShortcutsOptions = {
  onNewHabit: () => void;
  onHelp: () => void;
};

export type ShortcutDefinition = {
  /** Keys as shown in the help dialog */
  keys: readonly string[];
  /** Label key under `shortcuts.*` */
  label: "new" | "next" | "previous" | "toggle" | "details" | "help";
};
