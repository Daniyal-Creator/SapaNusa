import { revalidatePath } from "next/cache";
import { requireCurrentUserId } from "@/lib/auth";
import { LEARN_PATH } from "@/lib/auth-paths";
import { buildLearningPath } from "@/lib/learning-path";
import {
  lessonAttemptSchema,
  type LessonAttempt,
} from "@/lib/validators/lesson-attempt";
import type { LessonReward } from "@/lib/xp";
import type { Unit } from "./learning";
import { recordLessonAttempt } from "./progress";

export type LessonAttemptOutcome =
  { ok: true; reward: LessonReward } | { ok: false };

/** Jalur tempat Pelajaran itu berada beserta jumlah Soalnya. */
export type LessonAttemptTarget = {
  units: Unit[];
  questionCount: number;
};

// shortcut: skor dilaporkan klien dan hanya dibatasi jumlah soal, jadi kecurangan bisa menaikkan posisi di Papan Peringkat (paling banyak 30 XP per Pelajaran, sekali). Diterima untuk lomba; periksa jawaban di server sebelum dibuka untuk publik.
export async function saveLessonAttempt(
  input: unknown,
  findTarget: (
    attempt: LessonAttempt,
  ) => Promise<LessonAttemptTarget | undefined>,
): Promise<LessonAttemptOutcome> {
  const parsed = lessonAttemptSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { unitId, lessonId, correctCount } = parsed.data;

  const userId = await requireCurrentUserId();
  const target = await findTarget(parsed.data);
  const unit =
    target && buildLearningPath(target.units).find(({ id }) => id === unitId);
  const lesson = unit?.lessons.find(({ id }) => id === lessonId);
  if (
    !target ||
    !unit ||
    !lesson ||
    lesson.status === "locked" ||
    correctCount > target.questionCount
  ) {
    return { ok: false };
  }

  try {
    const reward = await recordLessonAttempt(userId, {
      lessonId,
      languageCode: unit.languageCode,
      isUnitTest: lesson.isUnitTest,
      correctCount,
      questionCount: target.questionCount,
    });
    if (reward.isPassed) {
      revalidatePath(LEARN_PATH);
    }
    return { ok: true, reward };
  } catch {
    return { ok: false };
  }
}
