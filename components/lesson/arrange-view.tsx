"use client";

import { UI_TEXT } from "@/lib/ui-text";
import type { ArrangeQuestion } from "@/lib/validators/question";
import { QuestionBubble } from "./question-bubble";
import type {
  QuestionFeedback,
  QuestionViewProps,
} from "./question-view-props";

const text = UI_TEXT.lesson;

const TILE_CLASSES =
  "min-h-12 rounded-xl border-2 px-4 text-lg font-bold wrap-break-word transition duration-100 ease-out";
const ACTIVE_TILE_CLASSES =
  "border-border-deco bg-surface text-heading shadow-card";
const IDLE_TILE_CLASSES =
  "cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none";
const USED_TILE_CLASSES =
  "border-surface-strong bg-surface-strong text-disabled";

function getPlacedTileClasses(feedback: QuestionFeedback) {
  if (feedback === null) return `${ACTIVE_TILE_CLASSES} ${IDLE_TILE_CLASSES}`;
  return feedback.isCorrect
    ? "border-success bg-success text-page shadow-button"
    : "border-danger bg-danger text-page shadow-button";
}

// Potongan di bank tidak berpindah tempat: ketuk menandainya terpakai, jadi fokus keyboard tetap di tombolnya.
export function ArrangeView({
  question,
  languageCode,
  draft,
  onDraftChange,
  feedback,
}: QuestionViewProps<ArrangeQuestion>) {
  const { pieces } = question.payload;
  const placed = draft.pieceIndexes;
  const isLocked = feedback !== null;

  function togglePiece(pieceIndex: number) {
    if (isLocked) return;
    const pieceIndexes = placed.includes(pieceIndex)
      ? placed.filter((index) => index !== pieceIndex)
      : [...placed, pieceIndex];
    onDraftChange({ ...draft, pieceIndexes });
  }

  return (
    <>
      <QuestionBubble languageCode={languageCode} feedback={feedback}>
        <p className="text-xl font-bold">{question.prompt}</p>
      </QuestionBubble>

      <div
        role="group"
        aria-label={text.answerArea}
        aria-live="polite"
        className="flex min-h-20 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed border-border-deco p-3"
      >
        {placed.length === 0 ? (
          <p className="self-center text-sm text-muted">{text.answerHint}</p>
        ) : (
          placed.map((pieceIndex) => (
            <button
              key={pieceIndex}
              type="button"
              lang={languageCode}
              aria-disabled={isLocked}
              onClick={() => togglePiece(pieceIndex)}
              className={`${TILE_CLASSES} ${getPlacedTileClasses(feedback)}`}
            >
              {pieces[pieceIndex]}
            </button>
          ))
        )}
      </div>

      <div
        role="group"
        aria-label={text.pieces}
        className="flex flex-wrap justify-center gap-2"
      >
        {pieces.map((piece, pieceIndex) => {
          const isUsed = placed.includes(pieceIndex);

          return (
            <button
              key={pieceIndex}
              type="button"
              lang={languageCode}
              aria-pressed={isUsed}
              aria-disabled={isLocked}
              onClick={() => togglePiece(pieceIndex)}
              className={`${TILE_CLASSES} ${isUsed ? USED_TILE_CLASSES : `${ACTIVE_TILE_CLASSES} ${isLocked ? "" : IDLE_TILE_CLASSES}`}`}
            >
              {piece}
            </button>
          );
        })}
      </div>
    </>
  );
}
