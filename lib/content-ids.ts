import type { LanguageCode } from "@/lib/languages";

// ID materi dirujuk data pengguna di database, jadi bentuknya tidak boleh berubah (ADR 0001).
export function buildUnitId(languageCode: LanguageCode, order: number) {
  return `${languageCode}-unit-${order}`;
}

export function buildLessonId(unitId: string, order: number) {
  return `${unitId}-lesson-${order}`;
}
