import type { InputHTMLAttributes } from "react";

export type HabitFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "id"> & {
  id: string;
  label: string;
  /** Microcopy under the control */
  hint?: string;
  onValueChange: (value: string) => void;
  invalid?: boolean;
};
