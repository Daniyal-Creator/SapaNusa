import { z } from "zod";

export const LANGUAGE_NAMES = {
  jv: "Jawa",
  su: "Sunda",
} as const;

export type LanguageCode = keyof typeof LANGUAGE_NAMES;

export const LANGUAGE_CODES = Object.keys(LANGUAGE_NAMES) as LanguageCode[];

export function isLanguageCode(code: string): code is LanguageCode {
  return code in LANGUAGE_NAMES;
}

export const languageCodeSchema = z.enum(
  LANGUAGE_CODES as [LanguageCode, ...LanguageCode[]],
);
