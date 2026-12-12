"use client";

import { useEffect } from "react";
import { StatusMessage } from "@/components/shell/status-message";
import { Button } from "@/components/ui/button";
import { submitLessonAttempt } from "@/app/belajar/[unitId]/[lessonId]/actions";
import { useSubmitOnce } from "@/hooks/use-submit-once";
import type { LanguageCode } from "@/lib/languages";
import { recordPendingLessonCompletion } from "@/lib/learning-progress-storage";
import { UI_TEXT } from "@/lib/ui-text";
import { getLevelUp } from "@/lib/xp";
import { LessonResult } from "./lesson-result";

const text = UI_TEXT.lesson.result;

type LessonCompletionProps = {
  unitId: string;
  lessonId: string;
  correctCount: number;
  questionCount: number;
  languageCode: LanguageCode;
  currentXp: number;
  backHref: string;
  onOpenExplanation?: () => void;
};

// XP dan kelulusan diputuskan server; layar hasil menunggu jawabannya.
export function LessonCompletion({
  unitId,
  lessonId,
  correctCount,
  questionCount,
  languageCode,
  currentXp,
  backHref,
  onOpenExplanation,
}: LessonCompletionProps) {
  const { state, retry } = useSubmitOnce(() =>
    submitLessonAttempt({ unitId, lessonId, correctCount }),
  );
  const isPassed =
    state.status === "done" && state.result.ok && state.result.reward.isPassed;
  const isFirstCompletion =
    state.status === "done" &&
    state.result.ok &&
    state.result.reward.isPassed &&
    state.result.reward.xp.total > 0;

  useEffect(() => {
    if (!isPassed) return;
    recordPendingLessonCompletion({ unitId, lessonId, isFirstCompletion });
  }, [isPassed, isFirstCompletion, unitId, lessonId]);

  if (state.status === "pending") {
    return (
      <StatusMessage
        mood="think"
        title={text.saving}
        description={text.savingBody}
      />
    );
  }
  if (state.status === "failed" || !state.result.ok) {
    return (
      <StatusMessage
        mood="think"
        title={text.saveFailedTitle}
        description={text.saveFailedBody}
      >
        <Button onClick={retry}>{text.retry}</Button>
      </StatusMessage>
    );
  }
  return (
    <LessonResult
      reward={state.result.reward}
      correctCount={correctCount}
      questionCount={questionCount}
      languageCode={languageCode}
      levelUp={getLevelUp(currentXp, state.result.reward.xp.total)}
      backHref={backHref}
      onOpenExplanation={onOpenExplanation}
    />
  );
}
