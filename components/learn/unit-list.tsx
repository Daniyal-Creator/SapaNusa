import { CircleCheck, Compass, Lock } from "lucide-react";
import type { PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;
const FULL_PERCENT = 100;

export function UnitList({ units }: { units: PathUnit[] }) {
  return (
    <section
      aria-labelledby="unit-list-heading"
      className="flex flex-col gap-3"
    >
      <h2 id="unit-list-heading" className="text-xl">
        {text.unitsHeading}
      </h2>
      <ol className="flex flex-col gap-3">
        {units.map((unit) => {
          const isLocked = unit.status === "locked";
          return (
            <li
              key={unit.id}
              aria-current={unit.status === "current" ? "step" : undefined}
              className={`card flex flex-col gap-1.5 bg-card/95 p-4 backdrop-blur-[2px] transition-colors aria-[current=step]:border-2 aria-[current=step]:border-primary aria-[current=step]:bg-card ${isLocked ? "opacity-80" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold tracking-wider text-muted uppercase">
                  {text.unitNumber(unit.order)}
                </p>
                <UnitBadge status={unit.status} />
              </div>
              <h3 className="text-lg leading-snug">{unit.title}</h3>
              <UnitStatus unit={unit} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function UnitBadge({ status }: { status: PathUnit["status"] }) {
  if (status === "completed") {
    return (
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-full bg-success-tint text-success"
      >
        <CircleCheck className="size-4" />
      </span>
    );
  }

  if (status === "current") {
    return (
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-full bg-highlight text-primary"
      >
        <Compass className="size-4" />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-7 place-items-center rounded-full bg-surface text-muted"
    >
      <Lock className="size-3.5" />
    </span>
  );
}

function UnitStatus({ unit }: { unit: PathUnit }) {
  if (unit.status === "completed") {
    return (
      <p className="flex items-center gap-1.5 text-sm font-bold text-success">
        <CircleCheck className="size-4" />
        {text.unitCompleted}
      </p>
    );
  }

  if (unit.status === "locked") {
    return (
      <p className="flex items-center gap-1.5 text-sm text-muted">
        <Lock className="size-4" />
        {text.unitLocked(unit.order - 1)}
      </p>
    );
  }

  const progressPercent =
    unit.lessons.length > 0
      ? Math.round((unit.completedCount / unit.lessons.length) * FULL_PERCENT)
      : 0;

  return (
    <div className="flex flex-col gap-1.5 pt-0.5">
      <div
        aria-hidden="true"
        className="h-2 w-full overflow-hidden rounded-full bg-surface-strong"
      >
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-300 ease-standard"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <p className="text-sm font-bold text-primary">
        {text.unitProgress(unit.completedCount, unit.lessons.length)}
      </p>
    </div>
  );
}
