import { AnswerOption, type OptionState } from "@/components/ui/answer-option";
import { UI_TEXT } from "@/lib/ui-text";
import type { QuestionFeedback } from "./question-view-props";

function getOptionState(
  optionIndex: number,
  selectedIndex: number | null,
  correctIndex: number,
  feedback: QuestionFeedback,
): OptionState {
  if (feedback === null) {
    return optionIndex === selectedIndex ? "selected" : "idle";
  }
  if (optionIndex === selectedIndex) {
    return feedback.isCorrect ? "correct" : "wrong";
  }
  return optionIndex === correctIndex ? "revealed" : "idle";
}

type OptionGridProps = {
  options: string[];
  lang?: string;
  selectedIndex: number | null;
  correctIndex: number;
  feedback: QuestionFeedback;
  onSelect: (optionIndex: number) => void;
  optionClassName?: string;
};

export function OptionGrid({
  options,
  lang,
  selectedIndex,
  correctIndex,
  feedback,
  onSelect,
  optionClassName,
}: OptionGridProps) {
  return (
    <div
      role="group"
      aria-label={UI_TEXT.lesson.options}
      className="grid grid-cols-2 gap-2.5 lg:gap-4"
    >
      {options.map((option, optionIndex) => (
        <AnswerOption
          key={optionIndex}
          text={option}
          lang={lang}
          state={getOptionState(
            optionIndex,
            selectedIndex,
            correctIndex,
            feedback,
          )}
          isInteractive={feedback === null}
          onSelect={() => onSelect(optionIndex)}
          className={optionClassName}
        />
      ))}
    </div>
  );
}
