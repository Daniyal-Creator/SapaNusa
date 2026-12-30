import { Button } from "@/components/ui/button";
import { getQuestionXp } from "@/lib/lesson/question-xp";
import { UI_TEXT } from "@/lib/ui-text";
import { ResultPanel } from "./result-panel";

const text = UI_TEXT.lesson;

type LessonFooterProps = {
  feedback: { isCorrect: boolean; correctAnswer: string } | null;
  canCheck: boolean;
  isLastQuestion: boolean;
  onCheck: () => void;
  onContinue: () => void;
};

export function LessonFooter({
  feedback,
  canCheck,
  isLastQuestion,
  onCheck,
  onContinue,
}: LessonFooterProps) {
  if (feedback === null) {
    return (
      // Menempel di tepi bawah layar bila soalnya lebih panjang dari layar HP; jarak bawah lebih lega agar tombol mudah dijangkau jempol.
      <div className="sticky bottom-0 z-10 -mx-4 -mb-4 rounded-b-3xl bg-page px-4 pt-2 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.25rem))] text-center lg:static lg:m-0 lg:bg-transparent lg:p-0">
        <Button
          className="w-full lg:w-auto lg:min-w-80 lg:text-lg"
          disabled={!canCheck}
          onClick={onCheck}
        >
          {text.check}
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Menjaga tinggi panel di desktop, supaya soal tidak bergeser saat tombol diganti hasil. */}
      <div aria-hidden="true" className="hidden h-13 lg:block" />
      <ResultPanel
        tone={feedback.isCorrect ? "correct" : "wrong"}
        title={feedback.isCorrect ? text.feedback.correct : text.feedback.wrong}
        description={
          feedback.isCorrect
            ? undefined
            : text.feedback.correctAnswer(feedback.correctAnswer)
        }
        xpEarned={getQuestionXp(feedback.isCorrect)}
        actionLabel={isLastQuestion ? text.seeResult : text.continue}
        onAction={onContinue}
      />
    </>
  );
}
