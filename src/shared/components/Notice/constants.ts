import type { NoticeTone } from "./types";

export const noticeToneClasses: Record<NoticeTone, string> = {
  neutral: "notice--neutral",
  info: "notice--info",
  success: "notice--success",
  warning: "notice--warning",
  error: "notice--error",
};
