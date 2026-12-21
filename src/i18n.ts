import { createI18n } from "@sito/app-core";
import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { FALLBACK_LANGUAGE, Language, LANGUAGE_STORAGE_KEY } from "./lang/constants";
import { DEFAULT_NAMESPACE, namespaces } from "./lang/nameSpaces";
// en
import enAuth from "./lang/en/auth.json";
import enCalendar from "./lang/en/calendar.json";
import enCategories from "./lang/en/categories.json";
import enCommon from "./lang/en/common.json";
import enHabits from "./lang/en/habits.json";
// es
import esAuth from "./lang/es/auth.json";
import esCalendar from "./lang/es/calendar.json";
import esCategories from "./lang/es/categories.json";
import esCommon from "./lang/es/common.json";
import esHabits from "./lang/es/habits.json";
// ca
import caAuth from "./lang/ca/auth.json";
import caCalendar from "./lang/ca/calendar.json";
import caCategories from "./lang/ca/categories.json";
import caCommon from "./lang/ca/common.json";
import caHabits from "./lang/ca/habits.json";

export default createI18n({
  i18n,
  use: [LanguageDetector, initReactI18next],
  resources: {
    en: {
      common: enCommon,
      auth: enAuth,
      habits: enHabits,
      calendar: enCalendar,
      categories: enCategories,
    },
    es: {
      common: esCommon,
      auth: esAuth,
      habits: esHabits,
      calendar: esCalendar,
      categories: esCategories,
    },
    ca: {
      common: caCommon,
      auth: caAuth,
      habits: caHabits,
      calendar: caCalendar,
      categories: caCategories,
    },
  },
  namespaces,
  defaultNS: DEFAULT_NAMESPACE,
  fallbackLng: FALLBACK_LANGUAGE,
  supportedLngs: Object.values(Language),
  detection: { order: ["localStorage", "navigator"], storageKey: LANGUAGE_STORAGE_KEY },
});
