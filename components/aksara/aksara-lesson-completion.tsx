"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { submitAksaraLessonAttempt } from "@/app/belajar/aksara/[unitId]/[lessonId]/actions";
import { RecapScoreTiles } from "@/components/lesson/recap-score-tiles";
import { RecapXpCard } from "@/components/lesson/recap-xp-card";
import { LessonSaveStatus } from "@/components/lesson/lesson-save-status";
import { Nusa } from "@/components/nusa/nusa";
import { AchievementHighlight } from "@/components/share/achievement-highlight";
import { Button, buttonClassName } from "@/components/ui/button";
import { useLessonAttempt } from "@/hooks/use-lesson-attempt";
import { useSavingStatus } from "@/hooks/use-saving-status";
import {
  getAchievementKey,
  getLessonAchievements,
  type UnitTestSummary,
} from "@/lib/achievement/achievements";
import type { AksaraKey } from "@/lib/aksara/types";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AksaraText } from "./aksara-text";

const text = UI_TEXT.aksara.completion;

type AksaraLessonCompletionProps = {
  unitId: string;
  lessonId: string;
  languageCode: LanguageCode;
  correctCount: number;
  total: number;
  newKeys: AksaraKey[];
  currentXp: number;
  learnerName: string;
  unitTest: UnitTestSummary | null;
  backHref: string;
  onOpenExplanation?: () => void;
};

export function AksaraLessonCompletion({
  unitId,
  lessonId,
  languageCode,
  correctCount,
  total,
  newKeys,
  currentXp,
  learnerName,
  unitTest,
  backHref,
  onOpenExplanation,
}: AksaraLessonCompletionProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Memuat ulang halaman setelah tersimpan membawa XP yang sudah bertambah; rekap menghitung dari XP sebelumnya.
  const [xpBeforeLesson] = useState(currentXp);
  const { reward, isFirstCompletion, isFailed, retry } = useLessonAttempt(
    () => submitAksaraLessonAttempt({ unitId, lessonId, correctCount }),
    { unitId, lessonId },
  );

  const { status, canShowResult } = useSavingStatus({
    isSaved: reward !== null,
    isFailed,
  });

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul hasil.
  useEffect(() => {
    titleRef.current?.focus();
  }, [canShowResult]);

  if (!reward || !canShowResult) {
    return (
      <LessonSaveStatus
        activity="aksara"
        status={status}
        languageCode={languageCode}
        onRetry={retry}
      />
    );
  }

  const achievements = getLessonAchievements({
    currentXp: xpBeforeLesson,
    reward,
    unitTest,
  });

  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 py-12 text-center">
      <Nusa
        outfit={languageCode}
        mood={reward.isPassed ? "happy" : "sad"}
        className="w-32"
      />
      <h1 ref={titleRef} tabIndex={-1} className="text-3xl outline-none">
        {reward.isPassed
          ? text.title
          : UI_TEXT.lesson.result.unitTestFailedTitle}
      </h1>
      <p className="font-bold text-muted">{text.score(correctCount, total)}</p>

      <RecapScoreTiles
        correctCount={correctCount}
        wrongCount={total - correctCount}
      />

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
        currentXp={xpBeforeLesson}
        languageCode={languageCode}
        wrongCount={total - correctCount}
      />

      {isFirstCompletion && newKeys.length > 0 && (
        <section className="card flex w-full flex-col gap-3 p-4">
          <h2 className="text-lg">{text.newCollection}</h2>
          <ul className="flex flex-wrap justify-center gap-2">
            {newKeys.map((key) => (
              <li
                key={key.id}
                className="flex min-w-16 flex-col items-center rounded-xl border-2 border-gold bg-highlight px-3 py-1.5"
              >
                <AksaraText languageCode={languageCode} className="text-3xl">
                  {key.display}
                </AksaraText>
                <span className="text-xs font-bold text-primary">
                  {key.latin}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex w-full flex-col gap-3 pt-2">
        <Link href={backHref} className={buttonClassName()}>
          {text.backToPath}
        </Link>
        {onOpenExplanation && (
          <Button variant="secondary" onClick={onOpenExplanation}>
            {UI_TEXT.lesson.explanation.open}
          </Button>
        )}
      </div>
    </main>
  );
}
