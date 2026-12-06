import { FALLBACK_LANGUAGE, Language } from "../../../lang/constants";

/**
 * @param language - i18next language ("es", "es-ES"…)
 * @returns the app language it maps to
 */
export const toAppLanguage = (language: string | undefined): Language => {
  const base = language?.split("-")[0];
  return (Object.values(Language) as string[]).includes(base ?? "")
    ? (base as Language)
    : FALLBACK_LANGUAGE;
};

/**
 * @param current - active app language
 * @returns the language after it, in the order of `Language`
 */
export const getNextLanguage = (current: Language): Language => {
  const languages = Object.values(Language);
  return languages[(languages.indexOf(current) + 1) % languages.length];
};
