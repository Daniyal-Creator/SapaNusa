import {
  NARRATION_TICK_MS,
  SECTION_DURATION_MS,
} from "@/lib/privacy-narration";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.privacy.narrator;

type NarrationProgressProps = {
  sectionIndex: number;
  sectionCount: number;
  elapsedMs: number;
};

/** Satu ruas untuk tiap bagian; ruas yang sedang dijelaskan terisi seiring waktunya. */
export function NarrationProgress({
  sectionIndex,
  sectionCount,
  elapsedMs,
}: NarrationProgressProps) {
  function getFillPercent(index: number) {
    if (index < sectionIndex) return 100;
    if (index > sectionIndex) return 0;
    return (elapsedMs / SECTION_DURATION_MS) * 100;
  }

  return (
    <div className="flex items-center gap-3">
      <div aria-hidden="true" className="flex flex-1 gap-1.5">
        {Array.from({ length: sectionCount }, (_, index) => (
          <span
            key={index}
            className="h-2 flex-1 overflow-hidden rounded-full bg-surface-strong"
          >
            <span
              className="block h-full rounded-full bg-gold transition-[width] ease-linear"
              style={{
                width: `${getFillPercent(index)}%`,
                transitionDuration: `${NARRATION_TICK_MS}ms`,
              }}
            />
          </span>
        ))}
      </div>
      <p className="text-sm font-bold text-muted">
        {text.sectionCounter(sectionIndex + 1, sectionCount)}
      </p>
    </div>
  );
}
