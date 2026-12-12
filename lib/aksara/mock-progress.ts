import type { Unit } from "@/lib/db/learning";
import type { LanguageCode } from "@/lib/languages";
import { LESSON_XP_REWARD } from "@/lib/xp";
import {
  AKSARA_SCRIPTS,
  buildAksaraLessonId,
  buildAksaraUnitId,
  listAksaraLessons,
} from "./curriculum";

// DATA CONTOH: progres aksara belum disimpan di database. Bagian backend menggantinya dengan progres milik pengguna.
const MOCK_COMPLETED_LESSON_COUNT: Record<LanguageCode, number> = {
  jv: 3,
  su: 6,
};

export function getMockCompletedAksaraLessonIds(languageCode: LanguageCode) {
  return listAksaraLessons(AKSARA_SCRIPTS[languageCode])
    .slice(0, MOCK_COMPLETED_LESSON_COUNT[languageCode])
    .map(({ lessonId }) => lessonId);
}

/** Unit aksara dalam bentuk yang sama dengan unit kosakata, agar jalur belajar bisa dipakai ulang. */
export function getMockAksaraUnits(languageCode: LanguageCode): Unit[] {
  const completedLessonIds = new Set(
    getMockCompletedAksaraLessonIds(languageCode),
  );

  return AKSARA_SCRIPTS[languageCode].units.map((unit, unitIndex) => {
    const unitOrder = unitIndex + 1;
    const unitId = buildAksaraUnitId(languageCode, unitOrder);
    return {
      id: unitId,
      languageCode,
      order: unitOrder,
      title: unit.title,
      lessons: unit.lessons.map((lesson, lessonIndex) => {
        const lessonId = buildAksaraLessonId(unitId, lessonIndex + 1);
        return {
          id: lessonId,
          order: lessonIndex + 1,
          title: lesson.title,
          description: lesson.description,
          xpReward: LESSON_XP_REWARD,
          isCompleted: completedLessonIds.has(lessonId),
        };
      }),
    };
  });
}
