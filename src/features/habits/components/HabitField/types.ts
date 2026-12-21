import type { InputHTMLAttributes } from "react";

export type HabitFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "id"> & {
  id: string;
  label: string;
  /** Microcopy under the control */
  hint?: string;
  onValueChange: (value: string) => void;
  invalid?: boolean;
  /** Why the value is wrong, under the control (with an icon, not color only); marks it invalid */
  error?: string;
};
