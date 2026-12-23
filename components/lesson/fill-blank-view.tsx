"use client";

import { UI_TEXT } from "@/lib/ui-text";
import type { FillBlankQuestion } from "@/lib/validators/question";
import { OptionGrid } from "./option-grid";
import { QuestionBubble } from "./question-bubble";
import type {
  QuestionFeedback,
  QuestionViewProps,
} from "./question-view-props";

function getBlankColorClass(feedback: QuestionFeedback) {
  if (feedback === null) return "border-border-deco";
  return feedback.isCorrect
    ? "border-success text-success"
    : "border-danger text-danger";
}

type BlankSlotProps = {
  word: string | null;
  feedback: QuestionFeedback;
};

function BlankSlot({ word, feedback }: BlankSlotProps) {
  return (
    <span
      className={`inline-flex h-9 min-w-20 lg:h-12 lg:min-w-28 items-end justify-center border-b-4 px-1 ${getBlankColorClass(feedback)}`}
    >
      {word ?? <span className="sr-only">{UI_TEXT.lesson.blank}</span>}
    </span>
  );
}

export function FillBlankView({
  question,
  languageCode,
  draft,
  onDraftChange,
  feedback,
}: QuestionViewProps<FillBlankQuestion>) {
  const { before, after, options } = question.payload;
  const chosenWord =
    draft.optionIndex === null ? null : options[draft.optionIndex];

  return (
    <>
      <QuestionBubble languageCode={languageCode} feedback={feedback}>
        <p className="text-sm font-bold text-muted">{question.prompt}</p>
        <p
          lang={languageCode}
          className="flex flex-wrap items-end gap-x-2 gap-y-1 font-heading text-2xl leading-tight font-extrabold lg:text-4xl"
        >
          {before && <span>{before}</span>}
          <BlankSlot word={chosenWord} feedback={feedback} />
          {after && <span>{after}</span>}
        </p>
      </QuestionBubble>
      <OptionGrid
        options={options}
        lang={languageCode}
        selectedIndex={draft.optionIndex}
        correctIndex={question.answer.optionIndex}
        feedback={feedback}
        onSelect={(optionIndex) => onDraftChange({ ...draft, optionIndex })}
      />
    </>
  );
}
