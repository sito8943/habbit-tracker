export type Option<T extends string> = {
  value: T;
  label: string;
};

export type OptionGroupProps<T extends string> = {
  /** Accessible name of the group */
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};
