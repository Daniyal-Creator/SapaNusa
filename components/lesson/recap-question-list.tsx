import { Check, X } from "lucide-react";
import type { LanguageCode } from "@/lib/languages";
import {
  getAnswerReveal,
  getRecapPrompt,
  type AnswerReveal,
} from "@/lib/lesson/lesson-recap";
import { UI_TEXT } from "@/lib/ui-text";
import type { Question } from "@/lib/validators/question";
import { RECAP_LIST_ITEM_STAGGER_MS } from "./recap-timing";

const text = UI_TEXT.lesson.result;

// Pemutar layar perlu tahu bagian mana yang berbahasa daerah agar dibaca dengan lafal yang benar.
function isPromptRegional(question: Question): boolean {
  switch (question.type) {
    case "multiple_choice":
      return question.payload.direction === "to-indonesian";
    case "fill_blank":
      return true;
    case "arrange":
    case "speak":
      return false;
  }
}

function areAnswersRegional(question: Question): boolean {
  return question.type === "multiple_choice"
    ? question.payload.direction === "to-regional"
    : true;
}

function StatusBadge({ isCorrect }: { isCorrect: boolean }) {
  const Icon = isCorrect ? Check : X;

  return (
    <span
      className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold text-page ${isCorrect ? "bg-success" : "bg-danger"}`}
    >
      <Icon className="size-3.5" />
      {isCorrect ? text.correctLabel : text.wrongLabel}
    </span>
  );
}

type AnswerRevealViewProps = {
  reveal: AnswerReveal;
  lang?: string;
};

function AnswerRevealView({ reveal, lang }: AnswerRevealViewProps) {
  if (reveal.kind === "sentence") {
    return (
      <p
        lang={lang}
        className="rounded-xl border-2 border-success bg-success-tint px-3 py-2 font-bold"
      >
        {reveal.sentence}
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-2">
      {reveal.options.map((option, optionIndex) => {
        const isCorrectOption = optionIndex === reveal.correctIndex;

        return (
          <li
            key={option}
            lang={lang}
            className={`flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-sm font-bold ${isCorrectOption ? "border-success bg-success-tint" : "border-border-deco text-muted"}`}
          >
            {isCorrectOption && (
              <Check
                aria-label={text.correctLabel}
                className="size-4 shrink-0 text-success"
              />
            )}
            {option}
          </li>
        );
      })}
    </ul>
  );
}

type RecapQuestionItemProps = {
  question: Question;
  number: number;
  isCorrect: boolean;
  languageCode: LanguageCode;
};

function RecapQuestionItem({
  question,
  number,
  isCorrect,
  languageCode,
}: RecapQuestionItemProps) {
  return (
    <li
      className={`flex animate-rise flex-col gap-2 rounded-2xl border-2 bg-page p-3 ${isCorrect ? "border-border-deco" : "border-danger"}`}
      style={{ animationDelay: `${number * RECAP_LIST_ITEM_STAGGER_MS}ms` }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold tracking-wider text-primary-active uppercase">
          {text.questionNumber(number)} ·{" "}
          {UI_TEXT.lesson.typeLabel[question.type]}
        </p>
        <StatusBadge isCorrect={isCorrect} />
      </div>
      <p
        lang={isPromptRegional(question) ? languageCode : undefined}
        className="font-heading text-lg leading-tight font-extrabold"
      >
        {getRecapPrompt(question)}
      </p>
      {isCorrect ? (
        <AnswerRevealView
          reveal={getAnswerReveal(question)}
          lang={areAnswersRegional(question) ? languageCode : undefined}
        />
      ) : (
        <p className="text-sm text-danger">{text.wrongHint}</p>
      )}
    </li>
  );
}

type RecapQuestionListProps = {
  questions: Question[];
  results: boolean[];
  languageCode: LanguageCode;
};

export function RecapQuestionList({
  questions,
  results,
  languageCode,
}: RecapQuestionListProps) {
  return (
    <section className="card flex w-full flex-col gap-3 p-4 text-left">
      <div>
        <h2 className="text-xl">{text.recapHeading}</h2>
        <p className="text-sm text-muted">{text.recapIntro}</p>
      </div>
      <ol className="flex flex-col gap-2.5">
        {questions.map((question, index) => (
          <RecapQuestionItem
            key={question.id}
            question={question}
            number={index + 1}
            isCorrect={results[index]}
            languageCode={languageCode}
          />
        ))}
      </ol>
    </section>
  );
}
