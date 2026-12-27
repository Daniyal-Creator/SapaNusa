import { CheckCircle2, NotebookPen, ShieldAlert } from "lucide-react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Ribbon } from "@/components/ui/ribbon";
import type { RoleplayReport } from "@/lib/db/roleplay-reports";
import type { ReportScores } from "@/lib/game/roleplay-report";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.report;
const RING_RADIUS = 34;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const PERCENT = 100;

const SUBSCORES: {
  key: Exclude<keyof ReportScores, "overall">;
  fillClassName: string;
}[] = [
  { key: "vocabulary", fillClassName: "bg-map-mid" },
  { key: "politeness", fillClassName: "bg-accent-brown" },
];

function ScoreRing({ score }: { score: number }) {
  return (
    <div
      role="img"
      aria-label={text.scoreLabel(score)}
      className="relative size-24 shrink-0 lg:size-28"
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
        <b className="font-heading text-3xl leading-none lg:text-4xl">
          {score}
        </b>
        <span className="text-[0.6rem] font-bold text-muted">{text.score}</span>
      </span>
    </div>
  );
}

type ResultActorProps = {
  name: string;
  roleName: string;
  outfit: LanguageCode;
  mood: NusaMood;
  isFacingLeft?: boolean;
  className?: string;
};

// Nusa pemain yang berdiri di tanah pemandangan, dengan papan nama seperti di panggung sesi.
function ResultActor({
  name,
  roleName,
  outfit,
  mood,
  isFacingLeft = false,
  className = "",
}: ResultActorProps) {
  return (
    <figure
      aria-label={name}
      className={`flex min-w-0 flex-col items-center self-end ${className}`}
    >
      <div className="relative w-28 sm:w-36 lg:w-52 xl:w-60">
        <div className={isFacingLeft ? "-scale-x-100" : ""}>
          <Nusa
            outfit={outfit}
            mood={mood}
            isInteractive={false}
            className="w-full"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-x-[18%] -bottom-1 -z-10 h-4 rounded-[50%] bg-heading/25 blur-[2px]"
        />
      </div>
      <figcaption className="mt-2 w-full max-w-44 rounded-2xl border-2 border-card bg-card/95 px-3 py-1.5 text-center shadow-[0_4px_0_var(--color-heading)] lg:max-w-56 lg:py-2">
        <b className="block truncate text-xs font-extrabold lg:text-base">
          {name}
        </b>
        <span className="block truncate text-[0.65rem] font-bold text-muted lg:text-xs">
          {UI_TEXT.roleplay.role(roleName)}
        </span>
      </figcaption>
    </figure>
  );
}

/** Panggung hasil: Nusa kamu di kiri, papan skor di tengah, Nusa partner di kanan. */
export function ReportSummary({ report }: { report: RoleplayReport }) {
  const isCompleted = report.outcome === "completed";

  return (
    <div className="grid w-full grid-cols-2 items-end gap-x-3 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)_minmax(0,1fr)] lg:gap-x-6">
      <div className="col-span-2 flex flex-col motion-safe:animate-rise lg:order-2 lg:col-span-1 lg:self-center">
        <div className="h-4 rounded-lg bg-linear-to-b from-accent-brown to-ribbon shadow-[0_3px_0_var(--color-heading)]" />
        <section className="mx-2.5 flex flex-col items-center gap-1 border-x-2 border-border-deco bg-card px-4 pt-4 pb-4 text-center motion-safe:animate-unroll">
          <Ribbon>{text.ribbon}</Ribbon>
          <h2 className="mt-1 text-xl leading-tight lg:text-2xl">
            {report.card.title}
          </h2>
          <p className="text-xs font-semibold text-muted">
            {text.language(LANGUAGE_NAMES[report.languageCode])}
          </p>
          <div className="mt-2 flex w-full items-center justify-center gap-4 text-left">
            <ScoreRing score={report.scores.overall} />
            <div className="flex min-w-0 flex-col gap-1 text-sm font-bold">
              <b className="font-heading text-4xl leading-none text-primary-active">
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
          </div>

          {report.outcome === "forfeited" && (
            <p className="mt-2 flex w-full items-center gap-2 rounded-2xl bg-danger-tint px-3 py-2 text-left text-sm font-bold text-danger">
              <ShieldAlert className="size-4 shrink-0" />
              {text.forfeited}
            </p>
          )}

          <div className="mt-3 flex w-full flex-col gap-2.5 border-t-2 border-dashed border-border-deco pt-3 text-left">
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
          </div>
          <p className="mt-2 text-xs font-semibold text-muted">
            {text.private}
          </p>
        </section>
        <div className="h-4 rounded-lg bg-linear-to-b from-accent-brown to-ribbon shadow-[0_3px_0_var(--color-heading)]" />
      </div>

      <ResultActor
        name={UI_TEXT.roleplay.you}
        roleName={report.card.roleA}
        outfit={report.languageCode === "jv" ? "su" : "jv"}
        mood={isCompleted ? "happy" : "think"}
        className="lg:order-1 lg:justify-self-end"
      />
      <ResultActor
        name={report.partnerName}
        roleName={report.card.roleB}
        outfit={report.languageCode}
        mood={isCompleted ? "wave" : "idle"}
        isFacingLeft
        className="lg:order-3 lg:justify-self-start"
      />
    </div>
  );
}
