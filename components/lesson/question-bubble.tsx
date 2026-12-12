import type { ReactNode } from "react";
import { preload } from "react-dom";
import { Nusa } from "@/components/nusa/nusa";
import { getLayerSrc, type NusaMood } from "@/components/nusa/rigs";
import { useInactivity } from "@/hooks/use-inactivity";
import { BORED_AFTER_MS, getWaitingMood } from "@/lib/lesson/bored-mood";
import type { LanguageCode } from "@/lib/languages";
import type { QuestionFeedback } from "./question-view-props";

function getFeedbackMood(
  feedback: QuestionFeedback,
  isTalking: boolean,
): NusaMood {
  if (isTalking) return "talk";
  if (feedback === null) return "idle";
  return feedback.isCorrect ? "happy" : "sad";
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
  // Lembar sprite bosan cukup besar; dimuat sejak soal tampil agar Nusa tidak kosong saat mulai duduk.
  preload(getLayerSrc(languageCode, "bored-sit-sprite"), { as: "image" });
  const reactionMood = mood ?? getFeedbackMood(feedback, isTalking);
  const isPlayerInactive = useInactivity(
    BORED_AFTER_MS,
    reactionMood === "idle",
  );
  const waitingMood = getWaitingMood(reactionMood, isPlayerInactive);

  return (
    <div className="flex items-end gap-1.5">
      <Nusa
        outfit={languageCode}
        mood={waitingMood}
        className={`w-26 shrink-0 transition-transform duration-300 ease-standard lg:w-32 ${
          waitingMood === "bored" ? "-translate-x-2.5 lg:-translate-x-3" : ""
        }`}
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
