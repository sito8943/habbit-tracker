import { Language } from "@/lang/constants";

/** Each language in its own language (autonym), so it is readable whatever the current one is */
export const LANGUAGE_NAMES: Record<Language, string> = {
  [Language.En]: "English",
  [Language.Es]: "Español",
  [Language.Ca]: "Català",
};
