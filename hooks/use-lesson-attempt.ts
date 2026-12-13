import { useEffect } from "react";
import type { LessonAttemptOutcome } from "@/lib/db/lesson-attempts";
import { recordPendingLessonCompletion } from "@/lib/learning-progress-storage";
import { useSubmitOnce } from "./use-submit-once";

type LessonIds = { unitId: string; lessonId: string };

// XP dan kelulusan diputuskan server. Pelajaran yang lulus dicatat agar jalur belajar memutar animasi maju.
export function useLessonAttempt(
  submit: () => Promise<LessonAttemptOutcome>,
  { unitId, lessonId }: LessonIds,
) {
  const { state, retry } = useSubmitOnce(submit);
  const reward =
    state.status === "done" && state.result.ok ? state.result.reward : null;
  const isPassed = reward?.isPassed ?? false;
  const isFirstCompletion = isPassed && (reward?.xp.total ?? 0) > 0;

  useEffect(() => {
    if (!isPassed) return;
    recordPendingLessonCompletion({ unitId, lessonId, isFirstCompletion });
  }, [isPassed, isFirstCompletion, unitId, lessonId]);

  const isFailed =
    state.status === "failed" || (state.status === "done" && !state.result.ok);

  return { reward, isFirstCompletion, isFailed, retry };
}
