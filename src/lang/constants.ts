/** Languages of the app (i18next codes) */
export const Language = {
  En: "en",
  Es: "es",
  Ca: "ca",
} as const;

export type Language = (typeof Language)[keyof typeof Language];

export const FALLBACK_LANGUAGE: Language = Language.En;

/** localStorage key holding the language the user picked */
export const LANGUAGE_STORAGE_KEY = "focus_habit_language";
