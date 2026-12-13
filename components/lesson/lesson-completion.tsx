"use client";

import { submitLessonAttempt } from "@/app/belajar/[unitId]/[lessonId]/actions";
import { useLessonAttempt } from "@/hooks/use-lesson-attempt";
import {
  getLessonAchievements,
  type UnitTestSummary,
} from "@/lib/achievement/achievements";
import type { LanguageCode } from "@/lib/languages";
import { getRecapCounts } from "@/lib/lesson/lesson-recap";
import type { Question } from "@/lib/validators/question";
import { LessonResult } from "./lesson-result";
import { LessonSaveStatus } from "./lesson-save-status";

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
  const { reward, isFailed, retry } = useLessonAttempt(
    () => submitLessonAttempt({ unitId, lessonId, correctCount }),
    { unitId, lessonId },
  );

  if (!reward) return <LessonSaveStatus isFailed={isFailed} onRetry={retry} />;
  return (
    <LessonResult
      reward={reward}
      questions={questions}
      results={results}
      currentXp={currentXp}
      languageCode={languageCode}
      achievements={getLessonAchievements({
        currentXp,
        reward,
        unitTest,
      })}
      learnerName={learnerName}
      backHref={backHref}
      onOpenExplanation={onOpenExplanation}
    />
  );
}
