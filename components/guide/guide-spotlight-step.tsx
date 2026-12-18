"use client";

import { useCallback, useState } from "react";
import { useGuideTargetRect } from "@/hooks/use-guide-target-rect";
import {
  computeCompanionPlacement,
  computeSpotlightFrame,
  GUIDE_DESKTOP_CARD_WIDTH_PX,
  GUIDE_ESTIMATED_CARD_HEIGHT_PX,
  type Size,
} from "@/lib/dashboard-guide";
import { GuideCompanion, type GuideCompanionProps } from "./guide-companion";
import { GuideSpotlight } from "./guide-spotlight";

const DEFAULT_CARD_SIZE: Size = {
  width: GUIDE_DESKTOP_CARD_WIDTH_PX,
  height: GUIDE_ESTIMATED_CARD_HEIGHT_PX,
};

type GuideSpotlightStepProps = Omit<
  GuideCompanionProps,
  "placement" | "onSizeChange"
> & {
  target: string;
  // Mengukur ulang sasaran saat halaman atau konteks tur berganti.
  measureKey: string;
  isInteractive: boolean;
  isBlocking?: boolean;
};

// Satu langkah sorotan: lubang terang di sekitar sasaran dan kartu Nusa yang menempel di sebelahnya.
export function GuideSpotlightStep({
  target,
  measureKey,
  isInteractive,
  isBlocking = true,
  ...companionProps
}: GuideSpotlightStepProps) {
  const [measuredCardSize, setMeasuredCardSize] =
    useState<Size>(DEFAULT_CARD_SIZE);
  const { targetRect, viewport } = useGuideTargetRect(target, measureKey);

  const handleCardSizeChange = useCallback((nextSize: Size) => {
    setMeasuredCardSize((previous) =>
      previous.width === nextSize.width && previous.height === nextSize.height
        ? previous
        : nextSize,
    );
  }, []);

  if (targetRect === null) {
    return isBlocking ? (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-50 bg-heading/45 transition-opacity duration-200"
      />
    ) : null;
  }

  const spotlightFrame = computeSpotlightFrame(targetRect, viewport);
  const placement = computeCompanionPlacement(spotlightFrame, viewport, {
    width: GUIDE_DESKTOP_CARD_WIDTH_PX,
    height: measuredCardSize.height,
  });

  return (
    <>
      <GuideSpotlight
        frame={spotlightFrame}
        viewport={viewport}
        isInteractive={isInteractive}
        isBlocking={isBlocking}
      />
      <GuideCompanion
        {...companionProps}
        placement={placement}
        onSizeChange={handleCardSizeChange}
      />
    </>
  );
}
