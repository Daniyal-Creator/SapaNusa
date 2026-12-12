import { Button } from "@/components/ui/button";
import { getQuestionXp } from "@/lib/lesson/question-xp";
import { UI_TEXT } from "@/lib/ui-text";
import { FooterBar, ResultPanel } from "./result-panel";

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
      <FooterBar className="border-t-2 border-border-deco bg-page">
        <Button
          className="w-full lg:ml-auto lg:w-auto lg:px-12"
          disabled={!canCheck}
          onClick={onCheck}
        >
          {text.check}
        </Button>
      </FooterBar>
    );
  }

  return (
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
  );
}
