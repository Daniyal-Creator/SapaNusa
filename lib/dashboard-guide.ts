import type { NusaMood } from "@/components/nusa/rigs";

export type GuideRoute = "/belajar" | "/main" | "/profil";

export type GuideTargetId =
  | "language-switcher"
  | "streak-meter"
  | "learning-path"
  | "nav-play"
  | "play-arena"
  | "nav-profile"
  | "profile-overview"
  | "profile-achievements";

export type GuideStepId =
  | "intro"
  | "language-switcher"
  | "streak-meter"
  | "learning-path"
  | "nav-play"
  | "play-arena"
  | "nav-profile"
  | "profile-overview"
  | "profile-achievements"
  | "finale";

export type GuideStepMode = "modal" | "spotlight";

export type DashboardGuideStep = {
  id: GuideStepId;
  route: GuideRoute;
  mode: GuideStepMode;
  target: GuideTargetId | null;
  mood: NusaMood;
  isInteractive: boolean;
  advancesOnRoute?: GuideRoute;
};

export type Rect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

export type ViewportSize = {
  width: number;
  height: number;
};

export type Size = {
  width: number;
  height: number;
};

export type CompanionDirection =
  "right" | "left" | "bottom" | "top" | "mobile-bottom" | "mobile-top";

export type CompanionPlacement = {
  top: number;
  left: number;
  width: number;
  direction: CompanionDirection;
  arrowOffset: number;
};

export const GUIDE_TARGET_ATTRIBUTE = "data-guide-target";
export const GUIDE_TARGET_REVEAL_EVENT = "sapanusa:guide-reveal-target";
export const GUIDE_STORAGE_KEY_PREFIX = "sapanusa:dashboard-guide:v1:";
export const GUIDE_SPOTLIGHT_PADDING_PX = 10;
export const GUIDE_VIEWPORT_MARGIN_PX = 16;
export const GUIDE_CARD_GAP_PX = 18;
export const GUIDE_DESKTOP_MIN_WIDTH_PX = 1024;
export const GUIDE_DESKTOP_CARD_WIDTH_PX = 408;
export const GUIDE_ESTIMATED_CARD_HEIGHT_PX = 320;
export const GUIDE_MOBILE_BOTTOM_NAV_CLEARANCE_PX = 96;
export const GUIDE_MOBILE_CARD_MAX_WIDTH_PX = 420;
export const GUIDE_ARROW_EDGE_PADDING_PX = 36;

export const DASHBOARD_GUIDE_STEPS: readonly DashboardGuideStep[] = [
  {
    id: "intro",
    route: "/belajar",
    mode: "modal",
    target: null,
    mood: "wave",
    isInteractive: false,
  },
  {
    id: "language-switcher",
    route: "/belajar",
    mode: "spotlight",
    target: "language-switcher",
    mood: "talk",
    isInteractive: false,
  },
  {
    id: "streak-meter",
    route: "/belajar",
    mode: "spotlight",
    target: "streak-meter",
    mood: "happy",
    isInteractive: false,
  },
  {
    id: "learning-path",
    route: "/belajar",
    mode: "spotlight",
    target: "learning-path",
    mood: "happy",
    isInteractive: false,
  },
  {
    id: "nav-play",
    route: "/belajar",
    mode: "spotlight",
    target: "nav-play",
    mood: "wave",
    isInteractive: true,
    advancesOnRoute: "/main",
  },
  {
    id: "play-arena",
    route: "/main",
    mode: "spotlight",
    target: "play-arena",
    mood: "talk",
    isInteractive: false,
  },
  {
    id: "nav-profile",
    route: "/main",
    mode: "spotlight",
    target: "nav-profile",
    mood: "wave",
    isInteractive: true,
    advancesOnRoute: "/profil",
  },
  {
    id: "profile-overview",
    route: "/profil",
    mode: "spotlight",
    target: "profile-overview",
    mood: "happy",
    isInteractive: false,
  },
  {
    id: "profile-achievements",
    route: "/profil",
    mode: "spotlight",
    target: "profile-achievements",
    mood: "happy",
    isInteractive: false,
  },
  {
    id: "finale",
    route: "/profil",
    mode: "modal",
    target: null,
    mood: "happy",
    isInteractive: false,
  },
] as const;

export function getGuideStorageKey(learnerId: string): string {
  return `${GUIDE_STORAGE_KEY_PREFIX}${learnerId}`;
}

export function shouldAutoStartGuide({
  totalXp,
  hasSeenGuide,
  pathname,
}: {
  totalXp: number;
  hasSeenGuide: boolean;
  pathname: string;
}): boolean {
  return totalXp === 0 && !hasSeenGuide && pathname === "/belajar";
}

export function getGuideStep(index: number): DashboardGuideStep | null {
  if (index < 0 || index >= DASHBOARD_GUIDE_STEPS.length) return null;
  return DASHBOARD_GUIDE_STEPS[index];
}

export function getNextGuideStepIndex(currentIndex: number): number | null {
  const nextIndex = currentIndex + 1;
  return nextIndex < DASHBOARD_GUIDE_STEPS.length ? nextIndex : null;
}

export function getPreviousGuideStepIndex(currentIndex: number): number | null {
  const previousIndex = currentIndex - 1;
  return previousIndex >= 0 ? previousIndex : null;
}

export function shouldAdvanceOnRouteChange(
  step: DashboardGuideStep,
  pathname: string,
): boolean {
  return (
    step.advancesOnRoute !== undefined && pathname === step.advancesOnRoute
  );
}

export function computeSpotlightFrame(
  targetRect: Rect,
  viewport: ViewportSize,
  padding = GUIDE_SPOTLIGHT_PADDING_PX,
): Rect {
  const edgeMargin = GUIDE_VIEWPORT_MARGIN_PX / 2;
  const maxWidth = Math.max(0, viewport.width - GUIDE_VIEWPORT_MARGIN_PX);
  const maxHeight = Math.max(0, viewport.height - GUIDE_VIEWPORT_MARGIN_PX);
  const rawLeft = targetRect.left - padding;
  const rawTop = targetRect.top - padding;
  const width = Math.min(targetRect.width + padding * 2, maxWidth);
  const height = Math.min(targetRect.height + padding * 2, maxHeight);
  const left = clamp(
    rawLeft,
    edgeMargin,
    Math.max(edgeMargin, viewport.width - width - edgeMargin),
  );
  const top = clamp(
    rawTop,
    edgeMargin,
    Math.max(edgeMargin, viewport.height - height - edgeMargin),
  );
  return { top, left, width, height };
}

export function computeCompanionPlacement(
  spotlight: Rect,
  viewport: ViewportSize,
  cardSize: Size = {
    width: GUIDE_DESKTOP_CARD_WIDTH_PX,
    height: GUIDE_ESTIMATED_CARD_HEIGHT_PX,
  },
): CompanionPlacement {
  if (viewport.width < GUIDE_DESKTOP_MIN_WIDTH_PX) {
    return computeMobileCompanionPlacement(
      spotlight,
      viewport,
      cardSize.height,
    );
  }
  return computeDesktopCompanionPlacement(spotlight, viewport, cardSize);
}

function computeMobileCompanionPlacement(
  spotlight: Rect,
  viewport: ViewportSize,
  cardHeight: number,
): CompanionPlacement {
  const width = Math.min(
    viewport.width - GUIDE_VIEWPORT_MARGIN_PX * 2,
    GUIDE_MOBILE_CARD_MAX_WIDTH_PX,
  );
  const left = Math.max(GUIDE_VIEWPORT_MARGIN_PX, (viewport.width - width) / 2);
  const targetMidY = spotlight.top + spotlight.height / 2;
  const isTargetInLowerHalf = targetMidY > viewport.height / 2;

  if (isTargetInLowerHalf) {
    return {
      top: GUIDE_VIEWPORT_MARGIN_PX,
      left,
      width,
      direction: "mobile-top",
      arrowOffset: width / 2,
    };
  }

  const maxBottomTop =
    viewport.height - cardHeight - GUIDE_MOBILE_BOTTOM_NAV_CLEARANCE_PX;
  const preferredTop = Math.max(
    spotlight.top + spotlight.height + GUIDE_CARD_GAP_PX,
    GUIDE_VIEWPORT_MARGIN_PX,
  );
  const top = clamp(
    preferredTop,
    GUIDE_VIEWPORT_MARGIN_PX,
    Math.max(GUIDE_VIEWPORT_MARGIN_PX, maxBottomTop),
  );

  return {
    top,
    left,
    width,
    direction: "mobile-bottom",
    arrowOffset: width / 2,
  };
}

function computeDesktopCompanionPlacement(
  spotlight: Rect,
  viewport: ViewportSize,
  cardSize: Size,
): CompanionPlacement {
  const width = Math.min(
    cardSize.width,
    viewport.width - GUIDE_VIEWPORT_MARGIN_PX * 2,
  );
  const effectiveHeight = Math.min(
    cardSize.height,
    viewport.height - GUIDE_VIEWPORT_MARGIN_PX * 2,
  );
  const maxLeft = Math.max(
    GUIDE_VIEWPORT_MARGIN_PX,
    viewport.width - width - GUIDE_VIEWPORT_MARGIN_PX,
  );
  const maxTop = Math.max(
    GUIDE_VIEWPORT_MARGIN_PX,
    viewport.height - effectiveHeight - GUIDE_VIEWPORT_MARGIN_PX,
  );

  const spaceRight =
    viewport.width -
    (spotlight.left + spotlight.width) -
    GUIDE_VIEWPORT_MARGIN_PX;
  const spaceLeft = spotlight.left - GUIDE_VIEWPORT_MARGIN_PX;
  const spaceBottom =
    viewport.height -
    (spotlight.top + spotlight.height) -
    GUIDE_VIEWPORT_MARGIN_PX;
  const spaceTop = spotlight.top - GUIDE_VIEWPORT_MARGIN_PX;

  const targetCenterY = spotlight.top + spotlight.height / 2;
  const targetCenterX = spotlight.left + spotlight.width / 2;
  const centeredY = clamp(
    targetCenterY - effectiveHeight / 2,
    GUIDE_VIEWPORT_MARGIN_PX,
    maxTop,
  );
  const centeredX = clamp(
    targetCenterX - width / 2,
    GUIDE_VIEWPORT_MARGIN_PX,
    maxLeft,
  );

  if (spaceRight >= width + GUIDE_CARD_GAP_PX) {
    return {
      top: centeredY,
      left: spotlight.left + spotlight.width + GUIDE_CARD_GAP_PX,
      width,
      direction: "right",
      arrowOffset: computeClampedArrowOffset(
        targetCenterY - centeredY,
        effectiveHeight,
      ),
    };
  }

  if (spaceBottom >= effectiveHeight + GUIDE_CARD_GAP_PX) {
    return {
      top: spotlight.top + spotlight.height + GUIDE_CARD_GAP_PX,
      left: centeredX,
      width,
      direction: "bottom",
      arrowOffset: computeClampedArrowOffset(targetCenterX - centeredX, width),
    };
  }

  if (spaceLeft >= width + GUIDE_CARD_GAP_PX) {
    return {
      top: centeredY,
      left: spotlight.left - width - GUIDE_CARD_GAP_PX,
      width,
      direction: "left",
      arrowOffset: computeClampedArrowOffset(
        targetCenterY - centeredY,
        effectiveHeight,
      ),
    };
  }

  if (spaceTop >= effectiveHeight + GUIDE_CARD_GAP_PX) {
    return {
      top: spotlight.top - effectiveHeight - GUIDE_CARD_GAP_PX,
      left: centeredX,
      width,
      direction: "top",
      arrowOffset: computeClampedArrowOffset(targetCenterX - centeredX, width),
    };
  }

  return {
    top: maxTop,
    left: maxLeft,
    width,
    direction: "bottom",
    arrowOffset: computeClampedArrowOffset(targetCenterX - maxLeft, width),
  };
}

function computeClampedArrowOffset(rawOffset: number, span: number): number {
  const minOffset = Math.min(GUIDE_ARROW_EDGE_PADDING_PX, span / 2);
  const maxOffset = Math.max(minOffset, span - GUIDE_ARROW_EDGE_PADDING_PX);
  return clamp(rawOffset, minOffset, maxOffset);
}

export function isRectOutsideComfortZone(
  rect: Rect,
  viewport: ViewportSize,
  marginPx: number = 96,
): boolean {
  const right = rect.left + rect.width;
  const bottom = rect.top + rect.height;
  return (
    rect.top < marginPx ||
    bottom > viewport.height - marginPx ||
    rect.left < marginPx ||
    right > viewport.width - marginPx
  );
}

export function isRectOutsideHorizontalViewport(
  rect: Rect,
  viewport: ViewportSize,
): boolean {
  return rect.left + rect.width <= 0 || rect.left >= viewport.width;
}

export function getGuideStepNumber(
  stepIndex: number,
  totalSteps: number = DASHBOARD_GUIDE_STEPS.length,
): number {
  return Math.min(Math.max(stepIndex + 1, 1), totalSteps);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
