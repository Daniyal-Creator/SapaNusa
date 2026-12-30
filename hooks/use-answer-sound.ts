import { useEffect, useRef } from "react";
import { playAnswerSound, type AnswerOutcome } from "@/lib/sound/answer-sound";

// Ref mencegah suara diputar ulang saat efek dijalankan lagi tanpa jawaban baru (Strict Mode, <Activity> ditampilkan lagi).
export function useAnswerSound(outcome: AnswerOutcome | null) {
  const playedOutcomeRef = useRef<AnswerOutcome | null>(null);

  useEffect(() => {
    if (outcome !== null && playedOutcomeRef.current !== outcome) {
      playAnswerSound(outcome);
    }
    playedOutcomeRef.current = outcome;
  }, [outcome]);
}
