"use client";

import { useEffect, useState } from "react";
import { useTypewriter } from "@/hooks/use-typewriter";
import {
  COMEBACK_READ_PAUSE_MS,
  FIRST_COMEBACK_STEP,
  getNextComebackStep,
  type ComebackStep,
} from "@/lib/comeback/dialogue";
import { UI_TEXT } from "@/lib/ui-text";

/** Nusa mengetik satu kalimat per langkah, lalu lanjut sendiri setelah jeda baca sampai kalimat terakhir. */
export function useComebackDialogue() {
  const [step, setStep] = useState<ComebackStep>(FIRST_COMEBACK_STEP);
  const line = UI_TEXT.comeback.lines[step];
  const { displayedText, isTyping, revealAll } = useTypewriter(line);
  const nextStep = getNextComebackStep(step);

  useEffect(() => {
    if (isTyping || !nextStep) return;
    const timeoutId = setTimeout(
      () => setStep(nextStep),
      COMEBACK_READ_PAUSE_MS,
    );
    return () => clearTimeout(timeoutId);
  }, [isTyping, nextStep]);

  // Ketukan pertama menampilkan kalimat utuh, ketukan berikutnya langsung ke kalimat selanjutnya.
  function tapBubble() {
    if (isTyping) revealAll();
    else if (nextStep) setStep(nextStep);
  }

  return {
    step,
    line,
    displayedText,
    isTyping,
    isLastLine: nextStep === null,
    tapBubble,
  };
}
