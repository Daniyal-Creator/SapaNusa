import type { Unit } from "@/lib/db/learning";
import { LESSON_XP_REWARD } from "@/lib/xp";
import { buildAksaraLessonId, buildAksaraUnitId } from "./curriculum";
import type { AksaraScript } from "./types";

/** Unit Aksara dalam bentuk yang sama dengan unit kosakata, agar jalur belajar bisa dipakai ulang. */
export function buildAksaraUnits(
  script: AksaraScript,
  completedLessonIds: ReadonlySet<string>,
): Unit[] {
  return script.units.map((unit, unitIndex) => {
    const unitOrder = unitIndex + 1;
    const unitId = buildAksaraUnitId(script.languageCode, unitOrder);
    return {
      id: unitId,
      languageCode: script.languageCode,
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
