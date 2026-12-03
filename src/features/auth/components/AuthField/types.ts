import type { InputHTMLAttributes, ReactNode } from "react";

export type AuthFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "placeholder"> & {
  label: string;
  error?: string;
  /** Control at the end of the field, such as the show-password button. */
  endAdornment?: ReactNode;
};
