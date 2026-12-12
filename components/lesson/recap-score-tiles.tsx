"use client";

import { Check, X } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import { UI_TEXT } from "@/lib/ui-text";
import { RECAP_COUNT_UP_MS, RECAP_STEP_DELAY_MS } from "./recap-timing";

const text = UI_TEXT.lesson.result;

type ScoreTileProps = {
  label: string;
  count: number;
  isCorrect: boolean;
  delayMs: number;
};

function ScoreTile({ label, count, isCorrect, delayMs }: ScoreTileProps) {
  const shownCount = useCountUp({
    from: 0,
    to: count,
    durationMs: RECAP_COUNT_UP_MS,
    delayMs,
  });
  const Icon = isCorrect ? Check : X;

  return (
    <div
      className={`flex animate-recap-pop items-center gap-3 rounded-2xl border-2 p-3 shadow-card ${isCorrect ? "border-success bg-success-tint" : "border-danger bg-danger-tint"}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-full text-page ${isCorrect ? "bg-success" : "bg-danger"}`}
      >
        <Icon className="size-6" />
      </span>
      <div className="text-left">
        <p
          className={`font-heading text-3xl leading-none font-extrabold tabular-nums ${isCorrect ? "text-success" : "text-danger"}`}
        >
          {shownCount}
        </p>
        <p className="text-sm font-bold">{label}</p>
      </div>
    </div>
  );
}

type RecapScoreTilesProps = {
  correctCount: number;
  wrongCount: number;
};

export function RecapScoreTiles({
  correctCount,
  wrongCount,
}: RecapScoreTilesProps) {
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      <ScoreTile
        label={text.correctLabel}
        count={correctCount}
        isCorrect
        delayMs={RECAP_STEP_DELAY_MS}
      />
      <ScoreTile
        label={text.wrongLabel}
        count={wrongCount}
        isCorrect={false}
        delayMs={RECAP_STEP_DELAY_MS * 2}
      />
    </div>
  );
}
