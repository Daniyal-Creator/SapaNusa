"use server";

import { getAksaraLesson, getAksaraUnits } from "@/lib/db/aksara";
import {
  saveLessonAttempt,
  type LessonAttemptOutcome,
} from "@/lib/db/lesson-attempts";

export async function submitAksaraLessonAttempt(
  input: unknown,
): Promise<LessonAttemptOutcome> {
  return saveLessonAttempt(input, async ({ unitId, lessonId }) => {
    const content = await getAksaraLesson(unitId, lessonId);
    if (!content) return undefined;
    return {
      units: await getAksaraUnits(content.script.languageCode),
      questionCount: content.lesson.questions.length,
    };
  });
}
