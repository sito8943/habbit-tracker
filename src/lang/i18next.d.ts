import "i18next";
import type auth from "./en/auth.json";
import type calendar from "./en/calendar.json";
import type categories from "./en/categories.json";
import type common from "./en/common.json";
import type habits from "./en/habits.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof common;
      auth: typeof auth;
      habits: typeof habits;
      calendar: typeof calendar;
      categories: typeof categories;
    };
  }
}
