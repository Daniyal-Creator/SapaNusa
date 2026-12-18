import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import type { LessonStatus, PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;

const DOT_STATUS_CLASSES: Record<LessonStatus, string> = {
  completed: "bg-gold",
  current: "bg-primary",
  locked: "bg-surface-strong text-muted",
};

type UnitNavigatorProps = {
  units: PathUnit[];
  activeIndex: number;
  onGoToUnit: (index: number) => void;
  className?: string;
};

/** Kontrol bantu geser kanvas: panah ke unit sebelum/berikutnya dan penanda unit yang sedang tampil. */
export function UnitNavigator({
  units,
  activeIndex,
  onGoToUnit,
  className = "",
}: UnitNavigatorProps) {
  return (
    <nav
      aria-label={text.unitsHeading}
      className={`items-center gap-2 rounded-full border-2 border-border-deco bg-page/90 p-1 shadow-card backdrop-blur-[2px] ${className}`}
    >
      <IconButton
        label={text.previousUnit}
        disabled={activeIndex <= 0}
        onClick={() => onGoToUnit(activeIndex - 1)}
        className="size-9 border-2 disabled:opacity-40"
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </IconButton>
      <ol className="flex items-center gap-1.5 px-1">
        {units.map((unit, index) => {
          const isActive = index === activeIndex;
          return (
            <li key={unit.id} className="flex">
              <button
                type="button"
                aria-label={text.goToUnit(
                  unit.order,
                  unit.title,
                  text.unitStatus[unit.status],
                )}
                aria-current={isActive ? "true" : undefined}
                onClick={() => onGoToUnit(index)}
                className={`grid h-3 cursor-pointer place-items-center rounded-full transition-[width,background-color] duration-300 ease-standard ${DOT_STATUS_CLASSES[unit.status]} ${isActive ? "w-8 ring-2 ring-gold ring-offset-2 ring-offset-page" : "w-3 hover:brightness-95"}`}
              >
                {unit.status === "locked" && isActive && (
                  <Lock aria-hidden="true" className="size-2.5" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <IconButton
        label={text.nextUnit}
        disabled={activeIndex >= units.length - 1}
        onClick={() => onGoToUnit(activeIndex + 1)}
        className="size-9 border-2 disabled:opacity-40"
      >
        <ChevronRight aria-hidden="true" className="size-5" />
      </IconButton>
    </nav>
  );
}
