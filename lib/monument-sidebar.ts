import { isLanguageCode, type LanguageCode } from "@/lib/languages";

export const SIDEBAR_MONUMENTS = [
  "tugu-jogja",
  "tugu-kujang",
  "monas",
] as const;

export type SidebarMonument = (typeof SIDEBAR_MONUMENTS)[number];

export const DEFAULT_SIDEBAR_MONUMENT: SidebarMonument = "monas";

const LANGUAGE_MONUMENTS: Partial<Record<string, SidebarMonument>> = {
  jv: "tugu-jogja",
  su: "tugu-kujang",
};

/** Memetakan kode bahasa aktif ke monumen sidebar; bahasa selain Jawa & Sunda memakai Monas. */
export function getSidebarMonument(
  languageCode: string | null | undefined,
): SidebarMonument {
  if (!languageCode) return DEFAULT_SIDEBAR_MONUMENT;
  return LANGUAGE_MONUMENTS[languageCode] ?? DEFAULT_SIDEBAR_MONUMENT;
}

export function resolveSidebarLanguage(
  paramValue: string | null,
  targetCodes: readonly LanguageCode[],
  fallback: LanguageCode,
): LanguageCode {
  if (paramValue && isLanguageCode(paramValue)) {
    if (targetCodes.length === 0 || targetCodes.includes(paramValue)) {
      return paramValue;
    }
  }
  return chooseFallbackLanguage(targetCodes, fallback) ?? fallback;
}

/** Menentukan monumen sidebar dari parameter bahasa dan daftar Bahasa Target pengguna. */
export function resolveSidebarMonument(
  paramValue: string | null,
  targetCodes: readonly string[],
  fallbackLanguage: string | null,
): SidebarMonument {
  if (paramValue) {
    if (targetCodes.length === 0 || targetCodes.includes(paramValue)) {
      return getSidebarMonument(paramValue);
    }
  }
  return getSidebarMonument(
    chooseFallbackLanguage(targetCodes, fallbackLanguage),
  );
}

// Bahasa cadangan (Bahasa Aktif) dipakai selama masih Bahasa Target; kalau tidak, Bahasa Target pertama.
function chooseFallbackLanguage<Code extends string>(
  targetCodes: readonly Code[],
  fallback: Code | null,
): Code | null {
  if (fallback !== null && targetCodes.includes(fallback)) return fallback;
  return targetCodes[0] ?? fallback;
}
