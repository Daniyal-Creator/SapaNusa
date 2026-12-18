"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { AchievementHighlight } from "@/components/share/achievement-highlight";
import { Button, buttonClassName } from "@/components/ui/button";
import {
  getAchievementKey,
  type Achievement,
} from "@/lib/achievement/achievements";
import type { LanguageCode } from "@/lib/languages";
import { getRecapCounts } from "@/lib/lesson/lesson-recap";
import { UI_TEXT } from "@/lib/ui-text";
import type { Question } from "@/lib/validators/question";
import type { LessonReward } from "@/lib/xp";
import { RecapQuestionList } from "./recap-question-list";
import { RecapScoreTiles } from "./recap-score-tiles";
import { RecapXpCard } from "./recap-xp-card";

const text = UI_TEXT.lesson.result;

type LessonResultProps = {
  reward: LessonReward;
  questions: Question[];
  /** Benar atau salahnya tiap soal, berurutan sesuai `questions`. */
  results: boolean[];
  currentXp: number;
  languageCode: LanguageCode;
  achievements: Achievement[];
  learnerName: string;
  backHref: string;
  onOpenExplanation?: () => void;
};

export function LessonResult({
  reward,
  questions,
  results,
  currentXp,
  languageCode,
  achievements,
  learnerName,
  backHref,
  onOpenExplanation,
}: LessonResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { correctCount, wrongCount } = getRecapCounts(results);

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul hasil.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lesson flex-col items-center gap-4 px-4 py-10 text-center">
      <Nusa
        outfit={languageCode}
        mood={reward.isPassed ? "happy" : "sad"}
        className="w-32 lg:w-40"
      />
      <h1 ref={titleRef} tabIndex={-1} className="text-4xl outline-none">
        {reward.isPassed ? text.title : text.unitTestFailedTitle}
      </h1>
      <p className="text-lg font-bold text-muted">
        {text.score(correctCount, questions.length)}
      </p>

      <RecapScoreTiles correctCount={correctCount} wrongCount={wrongCount} />

      {achievements.map((achievement) => (
        <AchievementHighlight
          key={getAchievementKey(achievement)}
          achievement={achievement}
          learnerName={learnerName}
          languageCode={languageCode}
        />
      ))}

      <RecapXpCard
        reward={reward}
        currentXp={currentXp}
        languageCode={languageCode}
        wrongCount={wrongCount}
      />

      <RecapQuestionList
        questions={questions}
        results={results}
        languageCode={languageCode}
      />

      <Link href={backHref} className={buttonClassName("primary", "w-full")}>
        {text.back}
      </Link>
      {onOpenExplanation && (
        <Button
          variant="secondary"
          className="w-full"
          onClick={onOpenExplanation}
        >
          {UI_TEXT.lesson.explanation.open}
        </Button>
      )}
    </main>
  );
}
