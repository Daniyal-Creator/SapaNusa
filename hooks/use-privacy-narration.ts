"use client";

import { useEffect, useReducer } from "react";
import {
  INITIAL_NARRATION,
  isLastSection,
  isNarrationFinished,
  NARRATION_TICK_MS,
  reducePrivacyNarration,
  type PrivacyNarration,
  type PrivacyNarrationAction,
} from "@/lib/privacy-narration";

/** Nusa menjelaskan bagian demi bagian dan lanjut sendiri saat waktunya habis, kecuali sedang dijeda. */
export function usePrivacyNarration(sectionCount: number) {
  const [narration, dispatch] = useReducer(
    (state: PrivacyNarration, action: PrivacyNarrationAction) =>
      reducePrivacyNarration(state, action, sectionCount),
    INITIAL_NARRATION,
  );
  const isFinished = isNarrationFinished(narration, sectionCount);
  const isPlaying = !narration.isPaused && !isFinished;

  useEffect(() => {
    if (!isPlaying) return;
    const intervalId = setInterval(
      () => dispatch({ kind: "ticked" }),
      NARRATION_TICK_MS,
    );
    return () => clearInterval(intervalId);
  }, [isPlaying]);

  return {
    ...narration,
    isFinished,
    isPlaying,
    isOnLastSection: isLastSection(narration, sectionCount),
    dispatch,
  };
}
