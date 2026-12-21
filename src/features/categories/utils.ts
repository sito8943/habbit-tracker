import { FALLBACK_LANGUAGE, Language } from "@/lang/constants";

/** @returns the language the suggested names come in for an i18n language: its own, else English */
export const categoryLanguage = (language: string | undefined): Language => {
  const base = language?.toLowerCase().split("-")[0];
  return Object.values(Language).find((candidate) => candidate === base) ?? FALLBACK_LANGUAGE;
};
