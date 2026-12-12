"use client";

import type { CSSProperties } from "react";
import { useCountUp } from "@/hooks/use-count-up";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { getLevelBarProgress } from "@/lib/lesson/lesson-recap";
import { getEffortXp } from "@/lib/lesson/question-xp";
import { UI_TEXT } from "@/lib/ui-text";
import type { LessonReward } from "@/lib/xp";
import { RECAP_COUNT_UP_MS, RECAP_STEP_DELAY_MS } from "./recap-timing";

const text = UI_TEXT.lesson.result;
const EARNED_XP_DELAY_MS = RECAP_STEP_DELAY_MS * 3;
const TOTAL_XP_DELAY_MS = RECAP_STEP_DELAY_MS * 5;

type XpRowProps = {
  label: string;
  xp: number;
  isTotal?: boolean;
};

function XpRow({ label, xp, isTotal = false }: XpRowProps) {
  return (
    <div
      className={`flex justify-between gap-4 ${isTotal ? "mt-1 border-t-2 border-border-deco pt-2 font-extrabold" : ""}`}
    >
      <dt>{label}</dt>
      <dd>{UI_TEXT.xpReward(xp)}</dd>
    </div>
  );
}

type XpTileProps = {
  value: string;
  label: string;
  delayMs: number;
  valueClassName?: string;
};

function XpTile({ value, label, delayMs, valueClassName = "" }: XpTileProps) {
  return (
    <div
      className="flex animate-recap-pop flex-col items-center gap-1 rounded-2xl border-2 border-border-deco bg-page p-3 text-center"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <p
        className={`font-heading text-3xl leading-none font-extrabold tabular-nums ${valueClassName}`}
      >
        {value}
      </p>
      <p className="text-xs font-bold text-muted">{label}</p>
    </div>
  );
}

type LevelBarProps = {
  xpBefore: number;
  xpEarned: number;
};

function LevelBar({ xpBefore, xpEarned }: LevelBarProps) {
  const {
    level,
    xpIntoLevel,
    xpForNextLevel,
    startPercent,
    endPercent,
    isLevelUp,
  } = getLevelBarProgress(xpBefore, xpEarned);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 text-sm font-bold">
        <span className="flex items-center gap-2">
          {text.level(level)}
          {isLevelUp && (
            <span
              className="animate-recap-pop rounded-full bg-gold px-2 py-0.5 text-xs font-extrabold text-heading"
              style={{ animationDelay: `${TOTAL_XP_DELAY_MS}ms` }}
            >
              {text.levelUp(level)}
            </span>
          )}
        </span>
        <span className="text-muted tabular-nums">
          {text.levelProgress(xpIntoLevel, xpForNextLevel)}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={text.level(level)}
        aria-valuemin={0}
        aria-valuemax={xpForNextLevel}
        aria-valuenow={xpIntoLevel}
        className={`h-4 overflow-hidden rounded-full border-2 border-border-deco bg-page ${isLevelUp ? "animate-level-glow" : ""}`}
      >
        <div
          className="h-full animate-level-fill rounded-full bg-gold"
          style={
            {
              "--fill-from": `${startPercent}%`,
              "--fill-to": `${endPercent}%`,
              animationDelay: `${TOTAL_XP_DELAY_MS}ms`,
            } as CSSProperties
          }
        />
      </div>
    </div>
  );
}

type RecapXpCardProps = {
  reward: LessonReward;
  currentXp: number;
  languageCode: LanguageCode;
  wrongCount: number;
};

export function RecapXpCard({
  reward: { isPassed, xp },
  currentXp,
  languageCode,
  wrongCount,
}: RecapXpCardProps) {
  const shownEarnedXp = useCountUp({
    from: 0,
    to: xp.total,
    durationMs: RECAP_COUNT_UP_MS,
    delayMs: EARNED_XP_DELAY_MS,
  });
  const shownTotalXp = useCountUp({
    from: currentXp,
    to: currentXp + xp.total,
    durationMs: RECAP_COUNT_UP_MS,
    delayMs: TOTAL_XP_DELAY_MS,
  });

  return (
    <section className="card flex w-full flex-col gap-4 p-4 text-left">
      <h2 className="text-xl">{text.xpHeading}</h2>

      <div className="grid grid-cols-2 gap-3">
        <XpTile
          value={UI_TEXT.xpReward(shownEarnedXp)}
          label={text.xpEarnedLabel}
          delayMs={EARNED_XP_DELAY_MS}
          valueClassName="text-primary-active"
        />
        <XpTile
          value={String(shownTotalXp)}
          label={text.totalXpLabel(LANGUAGE_NAMES[languageCode])}
          delayMs={TOTAL_XP_DELAY_MS}
        />
      </div>

      <LevelBar xpBefore={currentXp} xpEarned={xp.total} />

      {xp.total > 0 ? (
        <>
          <dl className="flex flex-col gap-1 text-sm">
            <XpRow label={text.completion} xp={xp.completion} />
            {xp.perfectBonus > 0 && (
              <XpRow label={text.perfectBonus} xp={xp.perfectBonus} />
            )}
            <XpRow label={text.total} xp={xp.total} isTotal />
          </dl>
          {wrongCount > 0 && (
            <p className="text-xs text-muted">
              {text.effortSummary(wrongCount, getEffortXp(wrongCount))}
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">
          {isPassed ? text.alreadyEarned : text.unitTestFailedBody}
        </p>
      )}
    </section>
  );
}
