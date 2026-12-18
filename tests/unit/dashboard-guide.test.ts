import { describe, expect, it } from "vitest";
import {
  computeCompanionPlacement,
  computeSpotlightFrame,
  DASHBOARD_GUIDE_STEPS,
  getGuideStep,
  getGuideStepNumber,
  getGuideStorageKey,
  getNextGuideStepIndex,
  getPreviousGuideStepIndex,
  GUIDE_ARROW_EDGE_PADDING_PX,
  GUIDE_STORAGE_KEY_PREFIX,
  GUIDE_VIEWPORT_MARGIN_PX,
  isRectOutsideComfortZone,
  isRectOutsideHorizontalViewport,
  shouldAdvanceOnRouteChange,
  shouldAutoStartGuide,
} from "@/lib/dashboard-guide";

describe("dashboard guide", () => {
  it("builds a unique storage key per learner", () => {
    expect(getGuideStorageKey("user-123")).toBe(
      `${GUIDE_STORAGE_KEY_PREFIX}user-123`,
    );
  });

  it("auto-starts only for new learners on /belajar who have not seen the guide", () => {
    expect(
      shouldAutoStartGuide({
        totalXp: 0,
        hasSeenGuide: false,
        pathname: "/belajar",
      }),
    ).toBe(true);

    expect(
      shouldAutoStartGuide({
        totalXp: 50,
        hasSeenGuide: false,
        pathname: "/belajar",
      }),
    ).toBe(false);

    expect(
      shouldAutoStartGuide({
        totalXp: 0,
        hasSeenGuide: true,
        pathname: "/belajar",
      }),
    ).toBe(false);

    expect(
      shouldAutoStartGuide({
        totalXp: 0,
        hasSeenGuide: false,
        pathname: "/profil",
      }),
    ).toBe(false);
  });

  it("navigates across the 10 ordered steps safely", () => {
    expect(DASHBOARD_GUIDE_STEPS).toHaveLength(10);
    expect(getGuideStep(-1)).toBeNull();
    expect(getGuideStep(DASHBOARD_GUIDE_STEPS.length)).toBeNull();
    expect(getGuideStep(0)?.id).toBe("intro");
    expect(getGuideStep(DASHBOARD_GUIDE_STEPS.length - 1)?.id).toBe("finale");

    expect(getNextGuideStepIndex(0)).toBe(1);
    expect(getNextGuideStepIndex(DASHBOARD_GUIDE_STEPS.length - 1)).toBeNull();
    expect(getPreviousGuideStepIndex(0)).toBeNull();
    expect(getPreviousGuideStepIndex(3)).toBe(2);
    expect(getGuideStepNumber(0)).toBe(1);
    expect(getGuideStepNumber(99)).toBe(DASHBOARD_GUIDE_STEPS.length);
    expect(getGuideStepNumber(99, 4)).toBe(4);
  });

  it("advances interactive nav steps when reaching their destination route", () => {
    const navPlayStep = DASHBOARD_GUIDE_STEPS.find(
      (step) => step.id === "nav-play",
    )!;
    const navProfileStep = DASHBOARD_GUIDE_STEPS.find(
      (step) => step.id === "nav-profile",
    )!;
    const learningPathStep = DASHBOARD_GUIDE_STEPS.find(
      (step) => step.id === "learning-path",
    )!;

    expect(shouldAdvanceOnRouteChange(navPlayStep, "/main")).toBe(true);
    expect(shouldAdvanceOnRouteChange(navPlayStep, "/belajar")).toBe(false);
    expect(shouldAdvanceOnRouteChange(navProfileStep, "/profil")).toBe(true);
    expect(shouldAdvanceOnRouteChange(learningPathStep, "/main")).toBe(false);
  });

  it("computes a padded spotlight frame clamped to viewport bounds", () => {
    const frame = computeSpotlightFrame(
      { top: 4, left: 2, width: 200, height: 50 },
      { width: 360, height: 740 },
      10,
    );

    expect(frame.top).toBeGreaterThanOrEqual(8);
    expect(frame.left).toBeGreaterThanOrEqual(8);
    expect(frame.width).toBe(220);
    expect(frame.height).toBe(70);
  });

  it("places Nusa to the right of sidebar items on desktop", () => {
    const placement = computeCompanionPlacement(
      { top: 180, left: 20, width: 210, height: 56 },
      { width: 1280, height: 800 },
    );

    expect(placement.direction).toBe("right");
    expect(placement.left).toBeGreaterThan(230);
    expect(placement.left + placement.width).toBeLessThanOrEqual(1280);
  });

  it("places Nusa at the top on mobile when highlighting the bottom nav", () => {
    const placement = computeCompanionPlacement(
      { top: 660, left: 120, width: 120, height: 60 },
      { width: 360, height: 740 },
    );

    expect(placement.direction).toBe("mobile-top");
    expect(placement.top).toBe(16);
    expect(placement.width).toBeLessThanOrEqual(328);
  });

  it("places Nusa below upper targets on mobile while clearing the bottom nav", () => {
    const placement = computeCompanionPlacement(
      { top: 70, left: 24, width: 260, height: 48 },
      { width: 360, height: 740 },
    );

    expect(placement.direction).toBe("mobile-bottom");
    expect(placement.top).toBeGreaterThanOrEqual(130);
  });

  it("never clips a tall companion card at the bottom edge of the viewport", () => {
    const cardSize = { width: 408, height: 340 };
    const viewport = { width: 1280, height: 720 };
    const bottomTarget = { top: 610, left: 540, width: 140, height: 84 };

    const placement = computeCompanionPlacement(
      bottomTarget,
      viewport,
      cardSize,
    );

    expect(placement.direction).toBe("right");
    expect(placement.top).toBeGreaterThanOrEqual(GUIDE_VIEWPORT_MARGIN_PX);
    expect(placement.top + cardSize.height).toBeLessThanOrEqual(
      viewport.height - GUIDE_VIEWPORT_MARGIN_PX,
    );
    expect(placement.arrowOffset).toBeGreaterThanOrEqual(
      GUIDE_ARROW_EDGE_PADDING_PX,
    );
    expect(placement.arrowOffset).toBeLessThanOrEqual(
      cardSize.height - GUIDE_ARROW_EDGE_PADDING_PX,
    );
  });

  it("detects targets outside the horizontal or vertical comfort zone", () => {
    const viewport = { width: 1280, height: 800 };

    expect(
      isRectOutsideComfortZone(
        { top: 300, left: 400, width: 144, height: 100 },
        viewport,
      ),
    ).toBe(false);
    expect(
      isRectOutsideComfortZone(
        { top: 300, left: 1360, width: 144, height: 100 },
        viewport,
      ),
    ).toBe(true);
    expect(
      isRectOutsideComfortZone(
        { top: 300, left: -120, width: 144, height: 100 },
        viewport,
      ),
    ).toBe(true);
    expect(
      isRectOutsideComfortZone(
        { top: 20, left: 400, width: 144, height: 100 },
        viewport,
      ),
    ).toBe(true);
  });

  it("identifies elements completely outside the horizontal viewport", () => {
    const viewport = { width: 1280, height: 800 };

    expect(
      isRectOutsideHorizontalViewport(
        { top: 300, left: 1290, width: 144, height: 100 },
        viewport,
      ),
    ).toBe(true);
    expect(
      isRectOutsideHorizontalViewport(
        { top: 300, left: -160, width: 144, height: 100 },
        viewport,
      ),
    ).toBe(true);
    expect(
      isRectOutsideHorizontalViewport(
        { top: 300, left: 500, width: 144, height: 100 },
        viewport,
      ),
    ).toBe(false);
  });
});
