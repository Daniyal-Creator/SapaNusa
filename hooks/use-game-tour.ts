"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  clampGameTourStepIndex,
  getGameTourSteps,
  getNextGameTourStepIndex,
  getPreviousGameTourStepIndex,
  isGameTourBlocking,
  shouldAutoStartGameTour,
  type GameTourContext,
  type GameTourStep,
  type GameTourTargetId,
} from "@/lib/game-tour";
import {
  hasSeenGameTour,
  markGameTourSeen,
  readBrowserTourStorage,
  subscribeGameTourStorage,
} from "@/lib/game-tour-storage";

type TourSession = { stepIndex: number; isReplay: boolean };

type UseGameTourOptions = {
  learnerId: string;
  context: GameTourContext;
  // Misalnya false untuk duel melawan pemain sungguhan: tur tidak boleh muncul sendiri di tengah Ronde.
  canAutoStart: boolean;
  unavailableTargets?: readonly GameTourTargetId[];
};

export type GameTourController = {
  context: GameTourContext;
  isActive: boolean;
  isReplay: boolean;
  isBlocking: boolean;
  // Tur pertama menahan mulainya permainan (Ronde atau waktu sesi) sampai selesai atau dilewati.
  isHoldingStart: boolean;
  step: GameTourStep | null;
  stepIndex: number;
  totalSteps: number;
  canGoBack: boolean;
  isLastStep: boolean;
  goNext: () => void;
  goPrevious: () => void;
  close: () => void;
  replay: () => void;
};

export function useGameTour({
  learnerId,
  context,
  canAutoStart,
  unavailableTargets,
}: UseGameTourOptions): GameTourController {
  const [session, setSession] = useState<TourSession | null>(null);
  const steps = getGameTourSteps(context, unavailableTargets);

  const hasSeenTour = useSyncExternalStore(
    subscribeGameTourStorage,
    () => hasSeenGameTour(readBrowserTourStorage(), context, learnerId),
    () => true,
  );

  const activeSession: TourSession | null =
    session ??
    (shouldAutoStartGameTour({
      hasSeenTour,
      canAutoStart,
      stepCount: steps.length,
    })
      ? { stepIndex: 0, isReplay: false }
      : null);

  const isActive = activeSession !== null && steps.length > 0;
  const stepIndex = clampGameTourStepIndex(
    activeSession?.stepIndex ?? 0,
    steps.length,
  );
  const isReplay = activeSession?.isReplay ?? false;

  const close = useCallback(() => {
    markGameTourSeen(readBrowserTourStorage(), context, learnerId);
    setSession(null);
  }, [context, learnerId]);

  useEffect(() => {
    if (!isActive) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, close]);

  function goNext() {
    const nextIndex = getNextGameTourStepIndex(stepIndex, steps.length);
    if (nextIndex === null) {
      close();
      return;
    }
    setSession({ stepIndex: nextIndex, isReplay });
  }

  function goPrevious() {
    const previousIndex = getPreviousGameTourStepIndex(stepIndex);
    if (previousIndex !== null) {
      setSession({ stepIndex: previousIndex, isReplay });
    }
  }

  return {
    context,
    isActive,
    isReplay,
    isBlocking: isActive && isGameTourBlocking(context, isReplay),
    isHoldingStart: isActive && !isReplay,
    step: isActive ? steps[stepIndex] : null,
    stepIndex,
    totalSteps: steps.length,
    canGoBack: stepIndex > 0,
    isLastStep: stepIndex === steps.length - 1,
    goNext,
    goPrevious,
    close,
    replay: () => setSession({ stepIndex: 0, isReplay: true }),
  };
}
