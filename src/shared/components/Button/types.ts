import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "text" | "filled" | "outlined";
export type ButtonColor = "primary" | "secondary" | "info" | "success" | "warning" | "error";

export type BaseButtonPropsType = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
  color?: ButtonColor;
  variant?: ButtonVariant;
  /** Shows a spinner in place of the label's width change and ignores clicks (like `disabled`) */
  loading?: boolean;
  /** Accessible text while `loading` */
  loadingLabel?: string;
};

export type IconButtonPropsType = Omit<BaseButtonPropsType, "aria-label" | "children"> & {
  "aria-label": string;
  /** The icon (a FontAwesomeIcon). */
  children: ReactNode;
};

export type LinkButtonPropsType = {
  to: string;
  children: ReactNode;
};
