import { ChevronLeft } from "lucide-react";
import type { CSSProperties } from "react";
import { IconButton } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.onboarding;

// Emoji tiap perhentian, urutannya sama dengan UI_TEXT.onboarding.stepNames. Emoji dipakai
// supaya terasa santai, bukan seperti formulir resmi.
const STEP_EMOJIS = ["🏡", "💬", "🗺️"] as const;
const DONE_EMOJI = "✅";

type StepState = "done" | "current" | "upcoming";

const STOP_CLASSES: Record<StepState, string> = {
  done: "border-success bg-success-tint",
  current:
    "scale-110 border-cta bg-card shadow-[0_0_0_4px_var(--color-gold-light)]",
  upcoming: "border-border-deco bg-surface",
};

// Hanya emojinya yang dipudarkan; bulatannya tetap padat supaya garis jalur tidak tembus.
const UPCOMING_EMOJI_CLASS = "opacity-50 grayscale";

const LABEL_CLASSES: Record<StepState, string> = {
  done: "text-success",
  current: "text-heading",
  upcoming: "text-muted",
};

function getStepState(index: number, currentIndex: number): StepState {
  if (index < currentIndex) return "done";
  return index === currentIndex ? "current" : "upcoming";
}

type TrailStyle = CSSProperties & { "--trail-progress": string };

// Jalur terisi dari perhentian pertama sampai perhentian sekarang.
function trailProgressStyle(stepIndex: number, stepCount: number): TrailStyle {
  const progress = stepCount > 1 ? stepIndex / (stepCount - 1) : 1;
  return { "--trail-progress": `${progress * 100}%` };
}

type OnboardingStepHeaderProps = {
  stepIndex: number;
  stepCount: number;
  onBack: () => void;
};

// Progres berbentuk perjalanan: tiap langkah satu perhentian di jalur yang sama.
export function OnboardingStepHeader({
  stepIndex,
  stepCount,
  onBack,
}: OnboardingStepHeaderProps) {
  const counter = text.stepCounter(stepIndex + 1, stepCount);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <IconButton label={text.back} onClick={onBack}>
          <ChevronLeft />
        </IconButton>
        <p className="rounded-full bg-highlight px-3 py-1 text-sm font-bold text-heading">
          {counter}
        </p>
      </div>
      <nav aria-label={counter} className="relative">
        {/* Garis jalur di belakang perhentian, dari tengah perhentian pertama sampai terakhir. */}
        <div
          aria-hidden="true"
          style={trailProgressStyle(stepIndex, stepCount)}
          className="absolute top-5 right-10 left-10 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-[repeating-linear-gradient(90deg,var(--color-border-deco)_0_8px,transparent_8px_14px)]"
        >
          <div className="h-full w-(--trail-progress) rounded-full bg-success transition-[width] duration-500 motion-reduce:transition-none" />
        </div>
        <ol className="relative flex justify-between">
          {text.stepNames.map((name, index) => {
            const state = getStepState(index, stepIndex);
            return (
              <li
                key={name}
                aria-current={state === "current" ? "step" : undefined}
                className="flex w-20 flex-col items-center gap-1.5 text-center"
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex size-10 items-center justify-center rounded-full border-2 text-xl transition-transform motion-reduce:transition-none ${STOP_CLASSES[state]}`}
                >
                  <span
                    className={
                      state === "upcoming" ? UPCOMING_EMOJI_CLASS : undefined
                    }
                  >
                    {state === "done" ? DONE_EMOJI : STEP_EMOJIS[index]}
                  </span>
                </span>
                <span
                  className={`text-xs leading-tight font-bold ${LABEL_CLASSES[state]}`}
                >
                  {name}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
