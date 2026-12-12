import { isLanguageCode, type LanguageCode } from "@/lib/languages";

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
  return targetCodes[0] ?? fallback;
}
