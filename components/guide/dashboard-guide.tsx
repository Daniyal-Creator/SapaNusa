"use client";

import { useCallback, useState } from "react";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { useDashboardGuide } from "@/hooks/use-dashboard-guide";
import { useGuideScrollLock } from "@/hooks/use-guide-scroll-lock";
import { useGuideTargetRect } from "@/hooks/use-guide-target-rect";
import {
  computeCompanionPlacement,
  computeSpotlightFrame,
  GUIDE_DESKTOP_CARD_WIDTH_PX,
  GUIDE_ESTIMATED_CARD_HEIGHT_PX,
  type GuideStepId,
  type Size,
} from "@/lib/dashboard-guide";
import { UI_TEXT } from "@/lib/ui-text";
import { GuideCompanion } from "./guide-companion";
import { GuideModal } from "./guide-modal";
import { GuideSpotlight } from "./guide-spotlight";

type DashboardGuideProps = {
  learnerId: string;
  nickname: string;
  outfit: NusaOutfit;
  totalXp: number;
};

type SpotlightStepId = Exclude<GuideStepId, "intro" | "finale">;

const DEFAULT_CARD_SIZE: Size = {
  width: GUIDE_DESKTOP_CARD_WIDTH_PX,
  height: GUIDE_ESTIMATED_CARD_HEIGHT_PX,
};

function getSpotlightCopy(stepId: SpotlightStepId) {
  return UI_TEXT.guide.steps[stepId];
}

export function DashboardGuide({
  learnerId,
  nickname,
  outfit,
  totalXp,
}: DashboardGuideProps) {
  const guide = useDashboardGuide({ learnerId, totalXp });
  const [measuredCardSize, setMeasuredCardSize] =
    useState<Size>(DEFAULT_CARD_SIZE);

  useGuideScrollLock(guide.isActive);

  const handleCardSizeChange = useCallback((nextSize: Size) => {
    setMeasuredCardSize((previous) =>
      previous.width === nextSize.width && previous.height === nextSize.height
        ? previous
        : nextSize,
    );
  }, []);

  const activeTarget =
    guide.isActive && guide.step?.mode === "spotlight"
      ? guide.step.target
      : null;
  const { targetRect, viewport } = useGuideTargetRect(
    activeTarget,
    guide.pathname,
  );

  if (!guide.isActive || guide.step === null) return null;

  if (guide.step.id === "intro") {
    return (
      <GuideModal
        variant="intro"
        outfit={outfit}
        nickname={nickname}
        canDismiss={guide.canDismiss}
        onPrimaryAction={guide.goNext}
        onSkip={guide.skipGuide}
      />
    );
  }

  if (guide.step.id === "finale") {
    return (
      <GuideModal
        variant="finale"
        outfit={outfit}
        nickname={nickname}
        canDismiss={guide.canDismiss}
        onPrimaryAction={guide.finishGuide}
        onSkip={guide.finishGuide}
      />
    );
  }

  if (targetRect === null) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-50 bg-heading/45 transition-opacity duration-200"
      />
    );
  }

  const spotlightFrame = computeSpotlightFrame(targetRect, viewport);
  const placement = computeCompanionPlacement(spotlightFrame, viewport, {
    width: GUIDE_DESKTOP_CARD_WIDTH_PX,
    height: measuredCardSize.height,
  });
  const copy = getSpotlightCopy(guide.step.id);

  return (
    <>
      <GuideSpotlight
        frame={spotlightFrame}
        viewport={viewport}
        isInteractive={guide.step.isInteractive}
      />
      <GuideCompanion
        stepId={guide.step.id}
        stepIndex={guide.stepIndex}
        totalSteps={guide.totalSteps}
        title={copy.title}
        body={copy.body}
        outfit={outfit}
        mood={guide.step.mood}
        placement={placement}
        canGoBack={guide.canGoBack}
        canDismiss={guide.canDismiss}
        onSizeChange={handleCardSizeChange}
        onNext={guide.goNext}
        onPrevious={guide.goPrevious}
        onSkip={guide.skipGuide}
      />
    </>
  );
}
