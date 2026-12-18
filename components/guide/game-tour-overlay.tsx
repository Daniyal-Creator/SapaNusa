"use client";

import type { NusaOutfit } from "@/components/nusa/rigs";
import type { GameTourController } from "@/hooks/use-game-tour";
import { useGuideScrollLock } from "@/hooks/use-guide-scroll-lock";
import { UI_TEXT } from "@/lib/ui-text";
import { GuideSpotlightStep } from "./guide-spotlight-step";

const text = UI_TEXT.gameTour;

type GameTourOverlayProps = {
  tour: GameTourController;
  outfit: NusaOutfit;
};

export function GameTourOverlay({ tour, outfit }: GameTourOverlayProps) {
  useGuideScrollLock(tour.isBlocking);

  if (!tour.isActive || tour.step === null) return null;

  const copy = text.steps[tour.step.id];

  return (
    <GuideSpotlightStep
      target={tour.step.target}
      measureKey={tour.context}
      isInteractive={false}
      isBlocking={tour.isBlocking}
      stepId={tour.step.id}
      stepIndex={tour.stepIndex}
      totalSteps={tour.totalSteps}
      title={copy.title}
      body={copy.body}
      outfit={outfit}
      mood={tour.step.mood}
      canGoBack={tour.canGoBack}
      canDismiss={false}
      nextLabel={tour.isLastStep ? text.finish : undefined}
      skipLabel={UI_TEXT.guide.skip}
      onNext={tour.goNext}
      onPrevious={tour.goPrevious}
      onSkip={tour.close}
    />
  );
}
