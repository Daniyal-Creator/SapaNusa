"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { Button, buttonClassName } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import type { LessonReward } from "@/lib/xp";

const text = UI_TEXT.lesson.result;

type XpRowProps = {
  label: string;
  xp: number;
  isTotal?: boolean;
};

function XpRow({ label, xp, isTotal = false }: XpRowProps) {
  return (
    <div
      className={`flex justify-between gap-4 ${isTotal ? "mt-1 border-t-2 border-border-deco pt-2 text-lg font-extrabold" : ""}`}
    >
      <dt>{label}</dt>
      <dd>{UI_TEXT.xpReward(xp)}</dd>
    </div>
  );
}

type LevelUpCardProps = {
  level: number;
  languageCode: LanguageCode;
};

function LevelUpCard({ level, languageCode }: LevelUpCardProps) {
  return (
    <section className="card flex w-full flex-col items-center gap-2 border-gold bg-highlight p-4">
      <Ribbon>{text.levelBadge(level)}</Ribbon>
      <h2 className="text-2xl">{text.levelUp(level)}</h2>
      <p>{text.levelUpBody(LANGUAGE_NAMES[languageCode])}</p>
    </section>
  );
}

type LessonResultProps = {
  reward: LessonReward;
  correctCount: number;
  questionCount: number;
  languageCode: LanguageCode;
  levelUp: number | null;
  backHref: string;
  onOpenExplanation?: () => void;
};

export function LessonResult({
  reward: { isPassed, xp },
  correctCount,
  questionCount,
  languageCode,
  levelUp,
  backHref,
  onOpenExplanation,
}: LessonResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul hasil.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lesson flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <Nusa outfit={languageCode} mood="happy" className="w-32 lg:w-40" />
      <h1 ref={titleRef} tabIndex={-1} className="text-4xl outline-none">
        {isPassed ? text.title : text.unitTestFailedTitle}
      </h1>
      <p className="text-lg font-bold text-muted">
        {text.score(correctCount, questionCount)}
      </p>
      {levelUp !== null && (
        <LevelUpCard level={levelUp} languageCode={languageCode} />
      )}

      <section className="card w-full p-4 text-left">
        <h2 className="text-xl">{text.xpHeading}</h2>
        {xp.total > 0 ? (
          <dl className="mt-2 flex flex-col gap-1">
            <XpRow label={text.completion} xp={xp.completion} />
            {xp.perfectBonus > 0 && (
              <XpRow label={text.perfectBonus} xp={xp.perfectBonus} />
            )}
            <XpRow label={text.total} xp={xp.total} isTotal />
          </dl>
        ) : (
          <p className="mt-2 text-muted">
            {isPassed ? text.alreadyEarned : text.unitTestFailedBody}
          </p>
        )}
      </section>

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
