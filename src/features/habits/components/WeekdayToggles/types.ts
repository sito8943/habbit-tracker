export type WeekdayTogglesProps = {
  /** Weekday bitmask, Monday = bit 0 */
  mask: number;
  onToggle: (index: number) => void;
};
