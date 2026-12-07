export const LANGUAGE_NAMES = {
  jv: "Jawa",
  su: "Sunda",
} as const;

export type LanguageCode = keyof typeof LANGUAGE_NAMES;

export const LANGUAGE_CODES = Object.keys(LANGUAGE_NAMES) as LanguageCode[];
