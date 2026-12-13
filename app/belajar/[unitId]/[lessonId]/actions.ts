"use server";

import { getUnit, getUnits } from "@/lib/db/learning";
import {
  saveLessonAttempt,
  type LessonAttemptOutcome,
} from "@/lib/db/lesson-attempts";
import { getLessonQuestions } from "@/lib/db/lessons";

export async function submitLessonAttempt(
  input: unknown,
): Promise<LessonAttemptOutcome> {
  return saveLessonAttempt(input, async ({ unitId, lessonId }) => {
    const unit = await getUnit(unitId);
    const questions = await getLessonQuestions(lessonId);
    if (!unit || !questions) return undefined;
    return {
      units: await getUnits(unit.languageCode),
      questionCount: questions.length,
    };
  });
}
