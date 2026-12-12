import { buildLessonId, buildUnitId } from "@/lib/content-ids";
import { LANGUAGE_CODES } from "@/lib/languages";
import { LESSON_SEEDS, type UnitContentSeed } from "./lesson-seeds";

// ID Pelajaran sebuah Unit, dengan Tes Unit sebagai ID terakhir.
export type UnitLessons = {
  unitSeed: UnitContentSeed;
  lessonIds: string[];
};

function listUnitLessons(): UnitLessons[] {
  return LANGUAGE_CODES.flatMap((languageCode) =>
    LESSON_SEEDS[languageCode].map((unitSeed, unitIndex) => {
      const unitId = buildUnitId(languageCode, unitIndex + 1);
      const lessonIds = Array.from(
        { length: unitSeed.length + 1 },
        (_, index) => buildLessonId(unitId, index + 1),
      );
      return { unitSeed, lessonIds };
    }),
  );
}

export const UNIT_LESSONS = listUnitLessons();
