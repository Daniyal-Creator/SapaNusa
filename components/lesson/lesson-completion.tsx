"use client";

import { useEffect } from "react";
import { StatusMessage } from "@/components/shell/status-message";
import { Button } from "@/components/ui/button";
import { submitLessonAttempt } from "@/app/belajar/[unitId]/[lessonId]/actions";
import { useSubmitOnce } from "@/hooks/use-submit-once";
import {
  getLessonAchievements,
  type UnitTestSummary,
} from "@/lib/achievement/achievements";
import type { LanguageCode } from "@/lib/languages";
import { getRecapCounts } from "@/lib/lesson/lesson-recap";
import { recordPendingLessonCompletion } from "@/lib/learning-progress-storage";
import { UI_TEXT } from "@/lib/ui-text";
import type { Question } from "@/lib/validators/question";
import { LessonResult } from "./lesson-result";

const text = UI_TEXT.lesson.result;

type LessonCompletionProps = {
  unitId: string;
  lessonId: string;
  questions: Question[];
  /** Benar atau salahnya tiap soal, berurutan sesuai `questions`. */
  results: boolean[];
  languageCode: LanguageCode;
  currentXp: number;
  learnerName: string;
  unitTest: UnitTestSummary | null;
  backHref: string;
  onOpenExplanation?: () => void;
};

// XP dan kelulusan diputuskan server; layar hasil menunggu jawabannya.
export function LessonCompletion({
  unitId,
  lessonId,
  questions,
  results,
  languageCode,
  currentXp,
  learnerName,
  unitTest,
  backHref,
  onOpenExplanation,
}: LessonCompletionProps) {
  const { correctCount } = getRecapCounts(results);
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
      questions={questions}
      results={results}
      currentXp={currentXp}
      languageCode={languageCode}
      achievements={getLessonAchievements({
        currentXp,
        reward: state.result.reward,
        unitTest,
      })}
      learnerName={learnerName}
      backHref={backHref}
      onOpenExplanation={onOpenExplanation}
    />
  );
}
