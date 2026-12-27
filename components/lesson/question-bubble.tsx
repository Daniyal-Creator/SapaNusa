import type { ReactNode } from "react";
import { preload } from "react-dom";
import { Nusa } from "@/components/nusa/nusa";
import { getLayerSrc, type NusaMood } from "@/components/nusa/rigs";
import { useInactivity } from "@/hooks/use-inactivity";
import { BORED_AFTER_MS, getWaitingMood } from "@/lib/lesson/bored-mood";
import type { LanguageCode } from "@/lib/languages";
import { GROUNDED_NUSA_CLASSES } from "./lesson-stage";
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
    // Di layar lebar balon menempel ke judul di atasnya, menutup jarak antarisi panel.
    <div className="flex items-end gap-4 lg:-mt-4">
      <div className="relative mb-6 flex min-w-0 flex-1 flex-col items-start justify-center gap-2 rounded-2xl border-2 border-border-deco bg-card p-4 shadow-card lg:mb-0 lg:gap-3 lg:rounded-t-none lg:rounded-b-3xl lg:border-t-0 lg:px-8 lg:pt-3 lg:pb-5 compact-desktop:pb-3">
        {children}
        <BubbleTail />
      </div>
      <Nusa
        outfit={languageCode}
        mood={waitingMood}
        className={`w-24 shrink-0 ${GROUNDED_NUSA_CLASSES}`}
      />
    </div>
  );
}

// Ekor balon yang menunjuk ke Nusa; pangkalnya menutupi garis tepi balon supaya terlihat menyatu.
function BubbleTail() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 30 32"
      className="absolute bottom-6 left-full -ml-0.5 w-5 overflow-visible lg:right-full lg:bottom-8 lg:left-auto lg:-mr-0.5 lg:ml-0 lg:w-9 lg:-scale-x-100"
    >
      <path
        d="M0 1C5 10 14 15 28 17C16 24 8 27 0 28"
        strokeWidth="2"
        className="fill-card stroke-border-deco lg:hidden"
      />
      {/* Di layar lebar Nusa berdiri lebih rendah dari balon, jadi ujung ekor menukik ke bawah ke arahnya. */}
      <path
        d="M0 1C8 6 16 16 22 31C14 26 7 23 0 20"
        strokeWidth="2"
        className="hidden fill-card stroke-border-deco lg:block"
      />
    </svg>
  );
}
