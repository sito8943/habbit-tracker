/** @returns whether the i18n language is Spanish (the only other language with suggested names) */
export const isSpanish = (language: string | undefined): boolean =>
  language?.toLowerCase().startsWith("es") ?? false;
