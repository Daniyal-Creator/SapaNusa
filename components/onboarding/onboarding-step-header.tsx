import { ChevronLeft } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { LessonProgressBar } from "@/components/ui/progress-bar";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.onboarding;

type OnboardingStepHeaderProps = {
  stepIndex: number;
  stepCount: number;
  onBack: () => void;
};

export function OnboardingStepHeader({
  stepIndex,
  stepCount,
  onBack,
}: OnboardingStepHeaderProps) {
  const counter = text.stepCounter(stepIndex + 1, stepCount);
  return (
    <div className="flex items-center gap-3">
      <IconButton label={text.back} onClick={onBack}>
        <ChevronLeft />
      </IconButton>
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex justify-between text-sm font-bold text-muted">
          <span>{counter}</span>
          <span>{text.stepNames[stepIndex]}</span>
        </div>
        <LessonProgressBar
          answered={stepIndex + 1}
          total={stepCount}
          label={counter}
        />
      </div>
    </div>
  );
}
