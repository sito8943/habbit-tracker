export type IconPickerProps = {
  /** Font Awesome name of the picked icon; null = the default one */
  value: string | null;
  /** Habit colour: tints the cells */
  color: string;
  /** @param icon - the name to pick; null for the default icon */
  onSelect: (icon: string | null) => void;
};
