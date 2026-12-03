import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "text" | "filled" | "outlined";
export type ButtonColor = "primary" | "secondary" | "info" | "success" | "warning" | "error";

export type BaseButtonPropsType = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
  color?: ButtonColor;
  variant?: ButtonVariant;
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
