import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { FALLBACK_LANGUAGE, Language, LANGUAGE_STORAGE_KEY } from "./lang/constants";
import { DEFAULT_NAMESPACE, namespaces } from "./lang/nameSpaces";
// en
import enAuth from "./lang/en/auth.json";
import enCalendar from "./lang/en/calendar.json";
import enCommon from "./lang/en/common.json";
import enHabits from "./lang/en/habits.json";
// es
import esAuth from "./lang/es/auth.json";
import esCalendar from "./lang/es/calendar.json";
import esCommon from "./lang/es/common.json";
import esHabits from "./lang/es/habits.json";

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: enCommon, auth: enAuth, habits: enHabits, calendar: enCalendar },
      es: { common: esCommon, auth: esAuth, habits: esHabits, calendar: esCalendar },
    },
    ns: namespaces,
    defaultNS: DEFAULT_NAMESPACE,
    fallbackLng: FALLBACK_LANGUAGE,
    supportedLngs: Object.values(Language),
    load: "languageOnly",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ["localStorage"],
    },
  });

/** Screen readers and the browser spell checker read the page language */
const setDocumentLanguage = (language: string) => {
  document.documentElement.lang = language;
};
i18n.on("languageChanged", setDocumentLanguage);
if (i18n.resolvedLanguage) setDocumentLanguage(i18n.resolvedLanguage);

export default i18n;
