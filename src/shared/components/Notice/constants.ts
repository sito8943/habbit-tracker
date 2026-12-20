import {
  faCircleCheck,
  faCircleInfo,
  faTriangleExclamation,
  faCircleExclamation,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import type { NoticeTone } from "./types";

export const noticeToneClasses: Record<NoticeTone, string> = {
  neutral: "notice--neutral",
  info: "notice--info",
  success: "notice--success",
  warning: "notice--warning",
  error: "notice--error",
};

/** Colour is never the only signal: every tone but neutral has a glyph before the text */
export const noticeToneIcons: Record<NoticeTone, IconDefinition | null> = {
  neutral: null,
  info: faCircleInfo,
  success: faCircleCheck,
  warning: faTriangleExclamation,
  error: faCircleExclamation,
};
