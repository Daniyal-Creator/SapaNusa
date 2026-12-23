import { AnswerOption, type OptionState } from "@/components/ui/answer-option";
import { UI_TEXT } from "@/lib/ui-text";
import { OptionMarker } from "./option-marker";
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

const DEFAULT_TEXT_CLASSES = "max-sm:text-lg lg:text-xl";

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
  optionClassName = DEFAULT_TEXT_CLASSES,
}: OptionGridProps) {
  return (
    <div
      role="group"
      aria-label={UI_TEXT.lesson.options}
      className="grid grid-cols-2 gap-2.5 lg:gap-x-4 lg:gap-y-3"
    >
      {options.map((option, optionIndex) => {
        const state = getOptionState(
          optionIndex,
          selectedIndex,
          correctIndex,
          feedback,
        );

        return (
          <AnswerOption
            key={optionIndex}
            text={option}
            lang={lang}
            state={state}
            isInteractive={feedback === null}
            onSelect={() => onSelect(optionIndex)}
            marker={<OptionMarker optionIndex={optionIndex} state={state} />}
            className={`lg:px-5 ${optionClassName}`}
          />
        );
      })}
    </div>
  );
}
