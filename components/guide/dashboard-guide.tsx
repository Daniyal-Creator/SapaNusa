"use client";

import type { NusaOutfit } from "@/components/nusa/rigs";
import { useDashboardGuide } from "@/hooks/use-dashboard-guide";
import { useGuideScrollLock } from "@/hooks/use-guide-scroll-lock";
import type { GuideStepId } from "@/lib/dashboard-guide";
import { UI_TEXT } from "@/lib/ui-text";
import { GuideModal } from "./guide-modal";
import { GuideSpotlightStep } from "./guide-spotlight-step";

type DashboardGuideProps = {
  learnerId: string;
  nickname: string;
  outfit: NusaOutfit;
  totalXp: number;
};

type SpotlightStepId = Exclude<GuideStepId, "intro" | "finale">;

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

  useGuideScrollLock(guide.isActive);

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

  if (guide.step.target === null) return null;

  const copy = getSpotlightCopy(guide.step.id);

  return (
    <GuideSpotlightStep
      target={guide.step.target}
      measureKey={guide.pathname}
      isInteractive={guide.step.isInteractive}
      stepId={guide.step.id}
      stepIndex={guide.stepIndex}
      totalSteps={guide.totalSteps}
      title={copy.title}
      body={copy.body}
      outfit={outfit}
      mood={guide.step.mood}
      canGoBack={guide.canGoBack}
      canDismiss={guide.canDismiss}
      skipLabel={UI_TEXT.guide.skip}
      onNext={guide.goNext}
      onPrevious={guide.goPrevious}
      onSkip={guide.skipGuide}
    />
  );
}
