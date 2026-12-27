import { MousePointerClick } from "lucide-react";
import { UI_TEXT } from "@/lib/ui-text";
import type { QuestionFeedback } from "./question-view-props";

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

type ArrangeBoardProps = {
  pieces: string[];
  placed: number[];
  feedback: QuestionFeedback;
  onPlacedChange: (pieceIndexes: number[]) => void;
  pieceLang?: string;
  pieceClassName?: string;
};

// Potongan di bank tidak berpindah tempat: ketuk menandainya terpakai, jadi fokus keyboard tetap di tombolnya.
export function ArrangeBoard({
  pieces,
  placed,
  feedback,
  onPlacedChange,
  pieceLang,
  pieceClassName = "",
}: ArrangeBoardProps) {
  const isLocked = feedback !== null;

  function togglePiece(pieceIndex: number) {
    if (isLocked) return;
    onPlacedChange(
      placed.includes(pieceIndex)
        ? placed.filter((index) => index !== pieceIndex)
        : [...placed, pieceIndex],
    );
  }

  return (
    <>
      <div
        role="group"
        aria-label={text.answerArea}
        aria-live="polite"
        className="flex min-h-20 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed border-border-deco bg-card p-3 lg:min-h-24"
      >
        {placed.length === 0 ? (
          <p className="self-center text-sm text-muted">{text.answerHint}</p>
        ) : (
          placed.map((pieceIndex) => (
            <button
              key={pieceIndex}
              type="button"
              lang={pieceLang}
              aria-disabled={isLocked}
              onClick={() => togglePiece(pieceIndex)}
              className={`${TILE_CLASSES} ${getPlacedTileClasses(feedback)} ${pieceClassName}`}
            >
              {pieces[pieceIndex]}
            </button>
          ))
        )}
      </div>

      <p
        className={`mx-auto flex items-center gap-2 rounded-2xl bg-card px-4 py-1.5 text-sm font-bold text-heading ${isLocked ? "invisible" : ""}`}
      >
        <MousePointerClick aria-hidden className="size-5 shrink-0" />
        {text.arrangeHint}
      </p>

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
              lang={pieceLang}
              aria-pressed={isUsed}
              aria-disabled={isLocked}
              onClick={() => togglePiece(pieceIndex)}
              className={`${TILE_CLASSES} ${isUsed ? USED_TILE_CLASSES : `${ACTIVE_TILE_CLASSES} ${isLocked ? "" : IDLE_TILE_CLASSES}`} ${pieceClassName}`}
            >
              {piece}
            </button>
          );
        })}
      </div>
    </>
  );
}
