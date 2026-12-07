import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import type { Question } from "@/lib/validators/question";

const text = UI_TEXT.lesson;

function getInstruction(question: Question, languageCode: LanguageCode) {
  const languageName = LANGUAGE_NAMES[languageCode];

  switch (question.type) {
    case "multiple_choice":
      return question.payload.direction === "to-indonesian"
        ? text.instruction.toIndonesian
        : text.instruction.toRegional(languageName);
    case "arrange":
      return text.instruction.arrange(languageName);
    case "fill_blank":
      return text.instruction.fillBlank;
    case "speak":
      return text.instruction.speak;
  }
}

type QuestionHeadingProps = {
  question: Question;
  languageCode: LanguageCode;
  number: number;
  total: number;
};

export function QuestionHeading({
  question,
  languageCode,
  number,
  total,
}: QuestionHeadingProps) {
  return (
    <header className="flex flex-col gap-1.5">
      <p className="text-xs font-extrabold tracking-wider text-primary-active uppercase">
        {text.typeLabel[question.type]} · {text.questionNumber(number, total)}
      </p>
      <h1 className="text-2xl leading-tight lg:text-3xl">
        {getInstruction(question, languageCode)}
      </h1>
    </header>
  );
}
