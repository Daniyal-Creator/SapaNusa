"use client";

import type { ArrangeQuestion } from "@/lib/validators/question";
import { ArrangeBoard } from "./arrange-board";
import { QuestionBubble } from "./question-bubble";
import type { QuestionViewProps } from "./question-view-props";

export function ArrangeView({
  question,
  languageCode,
  draft,
  onDraftChange,
  feedback,
}: QuestionViewProps<ArrangeQuestion>) {
  return (
    <>
      <QuestionBubble languageCode={languageCode} feedback={feedback}>
        <p className="text-xl font-bold lg:text-3xl">{question.prompt}</p>
      </QuestionBubble>
      <ArrangeBoard
        pieces={question.payload.pieces}
        placed={draft.pieceIndexes}
        feedback={feedback}
        onPlacedChange={(pieceIndexes) =>
          onDraftChange({ ...draft, pieceIndexes })
        }
        pieceLang={languageCode}
      />
    </>
  );
}
