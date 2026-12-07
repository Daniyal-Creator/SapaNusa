import { CheckCircle2, NotebookPen, ShieldAlert } from "lucide-react";
import { Nusa } from "@/components/nusa/nusa";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Ribbon } from "@/components/ui/ribbon";
import type { RoleplayReport } from "@/lib/db/roleplay-reports";
import type { ReportScores } from "@/lib/game/roleplay-report";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.report;
const RING_RADIUS = 34;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const PERCENT = 100;

const SUBSCORES: {
  key: Exclude<keyof ReportScores, "overall">;
  fillClassName: string;
}[] = [
  { key: "pronunciation", fillClassName: "bg-gold" },
  { key: "vocabulary", fillClassName: "bg-map-mid" },
  { key: "politeness", fillClassName: "bg-accent-brown" },
];

function ScoreRing({ score }: { score: number }) {
  return (
    <div
      role="img"
      aria-label={text.scoreLabel(score)}
      className="relative size-22 shrink-0"
    >
      <svg viewBox="0 0 86 86" aria-hidden className="size-full -rotate-90">
        <circle
          cx="43"
          cy="43"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="9"
          className="stroke-surface-strong"
        />
        <circle
          cx="43"
          cy="43"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - score / PERCENT)}
          className="stroke-gold"
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <b className="font-heading text-3xl leading-none">{score}</b>
        <span className="text-[0.6rem] font-bold text-muted">{text.score}</span>
      </span>
    </div>
  );
}

export function ReportSummary({ report }: { report: RoleplayReport }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="h-4 rounded-lg bg-linear-to-b from-accent-brown to-ribbon" />
      <section className="mx-2.5 -my-3 flex flex-col items-center gap-1 border-x-2 border-border-deco bg-card px-3 pt-5 pb-4 text-center motion-safe:animate-unroll">
        <Ribbon>{text.ribbon}</Ribbon>
        <h2 className="mt-1 text-xl leading-tight">{report.card.title}</h2>
        <p className="text-xs font-semibold text-muted">
          {text.language(LANGUAGE_NAMES[report.languageCode])}
        </p>
        <div className="mt-2 flex w-full items-end gap-3 text-left">
          <ScoreRing score={report.scores.overall} />
          <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-bold">
            <b className="font-heading text-3xl leading-none text-primary-active">
              {UI_TEXT.xpReward(report.xp)}
            </b>
            <span className="flex items-center gap-1 text-success">
              <CheckCircle2 className="size-4 shrink-0" />
              {text.goals(report.goalsCompleted, report.card.goals.length)}
            </span>
            <span className="flex items-center gap-1 text-danger">
              <NotebookPen className="size-4 shrink-0" />
              {text.corrections(report.correctionCount)}
            </span>
          </div>
          <Nusa
            outfit={report.languageCode}
            mood={report.outcome === "completed" ? "happy" : "think"}
            className="w-16 shrink-0"
          />
        </div>
      </section>
      <div className="h-4 rounded-lg bg-linear-to-b from-accent-brown to-ribbon" />

      {report.outcome === "forfeited" && (
        <p className="flex items-center gap-2 rounded-2xl bg-danger-tint px-3 py-2.5 text-sm font-bold text-danger">
          <ShieldAlert className="size-4 shrink-0" />
          {text.forfeited}
        </p>
      )}

      <section className="flex flex-col gap-2.5 rounded-2xl border-2 border-border-deco bg-surface p-3.5 motion-safe:animate-rise">
        {SUBSCORES.map(({ key, fillClassName }) => (
          <div key={key} className="flex flex-col gap-1">
            <div className="flex justify-between text-sm font-bold">
              <span>{text.subscores[key]}</span>
              <span className="text-muted">{report.scores[key]}</span>
            </div>
            <ProgressBar
              value={report.scores[key]}
              max={PERCENT}
              label={text.subscores[key]}
              fillClassName={fillClassName}
            />
          </div>
        ))}
      </section>
      <p className="text-center text-xs font-semibold text-muted">
        {text.private}
      </p>
    </div>
  );
}
