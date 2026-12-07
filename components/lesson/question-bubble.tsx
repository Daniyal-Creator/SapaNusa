import type { ReactNode } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import type { LanguageCode } from "@/lib/languages";
import type { QuestionFeedback } from "./question-view-props";

function getFeedbackMood(
  feedback: QuestionFeedback,
  isTalking: boolean,
): NusaMood {
  if (isTalking) return "talk";
  if (feedback === null) return "idle";
  return feedback.isCorrect ? "happy" : "think";
}

type QuestionBubbleProps = {
  languageCode: LanguageCode;
  feedback?: QuestionFeedback;
  isTalking?: boolean;
  // Mengganti ekspresi dari umpan balik, untuk soal yang punya keadaan sendiri seperti merekam.
  mood?: NusaMood;
  children: ReactNode;
};

export function QuestionBubble({
  languageCode,
  feedback = null,
  isTalking = false,
  mood,
  children,
}: QuestionBubbleProps) {
  return (
    <div className="flex items-end gap-1.5">
      <Nusa
        outfit={languageCode}
        mood={mood ?? getFeedbackMood(feedback, isTalking)}
        className="w-26 shrink-0 lg:w-32"
      />
      <div className="relative mb-6 flex min-w-0 flex-1 flex-col items-start gap-2 rounded-2xl border-2 border-border-deco bg-card p-4 shadow-card">
        <span
          aria-hidden
          className="absolute bottom-4 -left-2.5 size-4 rotate-45 border-b-2 border-l-2 border-border-deco bg-card"
        />
        {children}
      </div>
    </div>
  );
}
