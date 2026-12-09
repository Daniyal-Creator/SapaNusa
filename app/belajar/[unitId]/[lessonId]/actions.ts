"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireCurrentUserId } from "@/lib/auth";
import { getUnit } from "@/lib/db/learning";
import { getLessonQuestions } from "@/lib/db/lessons";
import { recordLessonAttempt } from "@/lib/db/progress";
import { buildLearningPath } from "@/lib/learning-path";
import type { LessonReward } from "@/lib/xp";

const lessonAttemptSchema = z.object({
  unitId: z.string().min(1),
  lessonId: z.string().min(1),
  correctCount: z.int().min(0),
});

export type LessonAttemptOutcome =
  { ok: true; reward: LessonReward } | { ok: false };

// shortcut: skor dilaporkan klien dan hanya dibatasi jumlah soal; kecurangan hanya menambah XP sendiri. Periksa jawaban di server bila ada peringkat antarpemain.
export async function submitLessonAttempt(
  input: unknown,
): Promise<LessonAttemptOutcome> {
  const parsed = lessonAttemptSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { unitId, lessonId, correctCount } = parsed.data;

  const userId = await requireCurrentUserId();
  const unit = await getUnit(unitId);
  const lesson =
    unit &&
    buildLearningPath([unit])[0].lessons.find(({ id }) => id === lessonId);
  const questions = await getLessonQuestions(lessonId);
  if (!unit || !lesson || !questions || correctCount > questions.length) {
    return { ok: false };
  }

  try {
    const reward = await recordLessonAttempt(userId, {
      lessonId,
      languageCode: unit.languageCode,
      isUnitTest: lesson.isUnitTest,
      correctCount,
      questionCount: questions.length,
    });
    if (reward.isPassed) {
      revalidatePath("/belajar");
    }
    return { ok: true, reward };
  } catch {
    return { ok: false };
  }
}
