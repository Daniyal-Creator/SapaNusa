import type { CssVariables } from "@/lib/css-variables";
import type { LanguageCode } from "@/lib/languages";
import { getUnitProgress } from "@/lib/learning-journey";
import type { LessonStatus, PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";
import { StepLandmark } from "./step-landmarks";

const text = UI_TEXT.learn;

const DOT_STATUS_CLASSES: Record<LessonStatus, string> = {
  completed: "bg-gold",
  current: "bg-primary",
  locked: "bg-surface-strong",
};

type UnitMilestonesProps = {
  units: PathUnit[];
  activeIndex: number;
  languageCode: LanguageCode;
  onGoToUnit: (index: number) => void;
};

/**
 * Titik tiap unit di scrollbar Nusa, masing-masing dengan monumen daerahnya.
 * Titiknya berada tepat di kanan tempat Nusa berhenti, supaya monumennya tidak tertutup Nusa.
 */
export function UnitMilestones({
  units,
  activeIndex,
  languageCode,
  onGoToUnit,
}: UnitMilestonesProps) {
  return (
    <nav aria-label={text.unitsHeading}>
      <ol>
        {units.map((unit, index) => {
          const isActive = index === activeIndex;
          const label = text.goToUnit(
            unit.order,
            unit.title,
            text.unitStatus[unit.status],
          );
          const position: CssVariables = {
            "--unit-progress": String(getUnitProgress(index, units.length)),
          };
          return (
            <li
              key={unit.id}
              style={position}
              className="absolute bottom-0.5 left-[calc(var(--unit-progress)*(100%-var(--milestone-width)-var(--runner-width))+var(--runner-width)+var(--milestone-width)/2)] w-(--milestone-width) -translate-x-1/2"
            >
              <button
                type="button"
                title={label}
                aria-label={label}
                aria-current={isActive ? "true" : undefined}
                onClick={() => onGoToUnit(index)}
                className="group flex w-full cursor-pointer flex-col items-center rounded-2xl"
              >
                <span
                  className={`pointer-events-none block w-full origin-bottom transition-transform duration-300 ease-standard group-hover:scale-110 ${isActive ? "scale-110" : ""}`}
                >
                  <StepLandmark
                    languageCode={languageCode}
                    stepIndex={index}
                    status={unit.status}
                  />
                </span>
                <span
                  className={`-mt-0.5 size-4 rounded-full border-2 ${DOT_STATUS_CLASSES[unit.status]} ${isActive ? "border-page ring-2 ring-gold" : "border-border-deco"}`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
