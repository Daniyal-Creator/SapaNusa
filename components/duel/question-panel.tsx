import { useAnswerSound } from "@/hooks/use-answer-sound";
import type { RoundQuestion } from "@/hooks/use-duel-match";
import { getAnswerOutcome } from "@/lib/sound/answer-sound";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AnswerOption, type OptionState } from "@/components/ui/answer-option";

const text = UI_TEXT.duel;

type QuestionPanelProps = {
  question: RoundQuestion;
  languageCode: LanguageCode;
  selectedOptionIndex: number | null;
  /** Null selama server belum menilai pilihan. */
  isAnswerCorrect: boolean | null;
  canAnswer: boolean;
  isRoundOver: boolean;
  onSelectOption: (optionIndex: number) => void;
};

function getOptionState(
  optionIndex: number,
  question: RoundQuestion,
  selectedOptionIndex: number | null,
  isAnswerCorrect: boolean | null,
  isRoundOver: boolean,
): OptionState {
  if (optionIndex === selectedOptionIndex) {
    if (isAnswerCorrect === null) return "selected";
    return isAnswerCorrect ? "correct" : "wrong";
  }
  const isCorrectOption = optionIndex === question.correctOptionIndex;
  return isRoundOver && isCorrectOption ? "revealed" : "idle";
}

export function QuestionPanel({
  question,
  languageCode,
  selectedOptionIndex,
  isAnswerCorrect,
  canAnswer,
  isRoundOver,
  onSelectOption,
}: QuestionPanelProps) {
  useAnswerSound(getAnswerOutcome(isAnswerCorrect));
  const asksForRegional = question.direction === "to-regional";
  const answerLanguageName = asksForRegional
    ? LANGUAGE_NAMES[languageCode]
    : text.indonesianName;
  const regionalLang = asksForRegional ? undefined : languageCode;
  const optionLang = asksForRegional ? languageCode : undefined;

  return (
    <div className="flex flex-col gap-3.5 lg:gap-5">
      <div aria-live="polite" className="card px-5 py-4 text-center lg:py-8">
        <h2>
          <span className="block font-sans text-sm font-bold text-muted">
            {text.promptLabel(answerLanguageName)}
          </span>{" "}
          <span
            lang={regionalLang}
            className="block text-4xl leading-tight lg:text-5xl"
          >
            “{question.prompt}”?
          </span>
        </h2>
      </div>
      <div
        role="group"
        aria-label={text.options}
        data-guide-target="duel-options"
        className="grid grid-cols-2 gap-2.5 lg:gap-4"
      >
        {question.options.map((option, optionIndex) => (
          <AnswerOption
            key={optionIndex}
            text={option}
            lang={optionLang}
            state={getOptionState(
              optionIndex,
              question,
              selectedOptionIndex,
              isAnswerCorrect,
              isRoundOver,
            )}
            isInteractive={canAnswer}
            onSelect={() => onSelectOption(optionIndex)}
          />
        ))}
      </div>
    </div>
  );
}
