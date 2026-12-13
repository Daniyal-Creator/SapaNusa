import type { LanguageCode } from "@/lib/languages";
import { JAVANESE_SCRIPT } from "./javanese";
import { SUNDANESE_SCRIPT } from "./sundanese";
import type {
  AksaraKey,
  AksaraLessonSeed,
  AksaraScript,
  AksaraUnitSeed,
  AksaraWord,
} from "./types";

export const AKSARA_SCRIPTS: Record<LanguageCode, AksaraScript> = {
  jv: JAVANESE_SCRIPT,
  su: SUNDANESE_SCRIPT,
};

const UNIT_ID_PREFIX = "aksara";

export function buildAksaraUnitId(languageCode: LanguageCode, order: number) {
  return `${UNIT_ID_PREFIX}-${languageCode}-unit-${order}`;
}

export function buildAksaraLessonId(unitId: string, order: number) {
  return `${unitId}-lesson-${order}`;
}

export type LocatedAksaraLesson = {
  script: AksaraScript;
  unit: AksaraUnitSeed;
  unitOrder: number;
  lesson: AksaraLessonSeed;
  lessonOrder: number;
};

/** Semua Pelajaran Aksara sebuah aksara dalam urutan belajar, lengkap dengan id-nya. */
export function listAksaraLessons(script: AksaraScript) {
  return script.units.flatMap((unit, unitIndex) => {
    const unitOrder = unitIndex + 1;
    const unitId = buildAksaraUnitId(script.languageCode, unitOrder);
    return unit.lessons.map((lesson, lessonIndex) => ({
      unitId,
      lessonId: buildAksaraLessonId(unitId, lessonIndex + 1),
      lesson,
    }));
  });
}

export function findAksaraLesson(
  unitId: string,
  lessonId: string,
): LocatedAksaraLesson | undefined {
  for (const script of Object.values(AKSARA_SCRIPTS)) {
    const unitIndex = script.units.findIndex(
      (_, index) =>
        buildAksaraUnitId(script.languageCode, index + 1) === unitId,
    );
    if (unitIndex === -1) continue;

    const unit = script.units[unitIndex];
    const lessonIndex = unit.lessons.findIndex(
      (_, index) => buildAksaraLessonId(unitId, index + 1) === lessonId,
    );
    if (lessonIndex === -1) return undefined;

    return {
      script,
      unit,
      unitOrder: unitIndex + 1,
      lesson: unit.lessons[lessonIndex],
      lessonOrder: lessonIndex + 1,
    };
  }
  return undefined;
}

export function getKeysByIds(script: AksaraScript, keyIds: string[]) {
  const wanted = new Set(keyIds);
  // Mengikuti urutan keyboard, bukan urutan id, agar koleksi selalu tersusun rapi.
  return script.keys.filter((key) => wanted.has(key.id));
}

/** Aksara yang sudah terkumpul dari Pelajaran Aksara yang id-nya diberikan. */
export function getCollectedKeys(
  script: AksaraScript,
  lessonIds: string[],
): AksaraKey[] {
  const includedLessonIds = new Set(lessonIds);
  const keyIds = listAksaraLessons(script)
    .filter(({ lessonId }) => includedLessonIds.has(lessonId))
    .flatMap(({ lesson }) => lesson.newKeyIds);
  return getKeysByIds(script, keyIds);
}

/** Id Pelajaran Aksara sampai dan termasuk `lessonId`, dalam urutan belajar. */
export function getLessonIdsThrough(script: AksaraScript, lessonId: string) {
  const lessonIds = listAksaraLessons(script).map((entry) => entry.lessonId);
  return lessonIds.slice(0, lessonIds.indexOf(lessonId) + 1);
}

export function spellSyllable(script: AksaraScript, keyIds: string[]) {
  const keysById = new Map(script.keys.map((key) => [key.id, key]));
  return keyIds.map((keyId) => keysById.get(keyId)?.insert ?? "").join("");
}

export function spellWord(script: AksaraScript, word: AksaraWord) {
  return word.syllables.map((keyIds) => spellSyllable(script, keyIds)).join("");
}
