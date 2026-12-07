import { CircleCheck, Lock } from "lucide-react";
import type { PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;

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
        {units.map((unit) => (
          <li
            key={unit.id}
            aria-current={unit.status === "current" ? "step" : undefined}
            className="card flex flex-col gap-1 p-4 aria-[current=step]:border-2 aria-[current=step]:border-primary"
          >
            <p className="text-xs font-bold tracking-wider text-muted uppercase">
              {text.unitNumber(unit.order)}
            </p>
            <h3 className="text-lg">{unit.title}</h3>
            <UnitStatus unit={unit} />
          </li>
        ))}
      </ol>
    </section>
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

  return (
    <p className="text-sm font-bold text-primary">
      {text.unitProgress(unit.completedCount, unit.lessons.length)}
    </p>
  );
}
