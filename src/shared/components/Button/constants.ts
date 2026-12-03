import type { ButtonVariant as SitoButtonVariant } from "@sito/ui";
import type { ButtonVariant } from "./types";

/** App variant names mapped to @sito/ui's (filled = submit). */
export const SITO_VARIANT: Record<ButtonVariant, SitoButtonVariant> = {
  text: "text",
  filled: "submit",
  outlined: "outlined",
};
