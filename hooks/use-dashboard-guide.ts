"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  DASHBOARD_GUIDE_STEPS,
  getGuideStep,
  getNextGuideStepIndex,
  getPreviousGuideStepIndex,
  shouldAdvanceOnRouteChange,
  shouldAutoStartGuide,
  type DashboardGuideStep,
} from "@/lib/dashboard-guide";
import {
  hasSeenDashboardGuide,
  markDashboardGuideSeen,
  subscribeGuideReplay,
  subscribeGuideStorage,
} from "@/lib/dashboard-guide-storage";

type ManualGuideSession = {
  stepIndex: number;
  isReplay: boolean;
};

type UseDashboardGuideParams = {
  learnerId: string;
  totalXp: number;
};

export type DashboardGuideController = {
  isActive: boolean;
  stepIndex: number;
  totalSteps: number;
  step: DashboardGuideStep | null;
  canGoBack: boolean;
  canDismiss: boolean;
  isLastStep: boolean;
  pathname: string;
  goNext: () => void;
  goPrevious: () => void;
  skipGuide: () => void;
  finishGuide: () => void;
};

export function useDashboardGuide({
  learnerId,
  totalXp,
}: UseDashboardGuideParams): DashboardGuideController {
  const pathname = usePathname();
  const router = useRouter();
  const [manualSession, setManualSession] = useState<ManualGuideSession | null>(
    null,
  );
  const [observedPathname, setObservedPathname] = useState(pathname);

  const hasSeenGuide = useSyncExternalStore(
    subscribeGuideStorage,
    () => hasSeenDashboardGuide(learnerId),
    () => true,
  );

  const isAutoStarting =
    manualSession === null &&
    shouldAutoStartGuide({ totalXp, hasSeenGuide, pathname });

  const activeStepIndex =
    manualSession !== null
      ? manualSession.stepIndex
      : isAutoStarting
        ? 0
        : null;

  // Ketika user mengklik langsung tombol navigasi yang disorot, majukan langkah secara mulus tanpa efek ganda.
  if (pathname !== observedPathname) {
    setObservedPathname(pathname);
    if (manualSession !== null) {
      const current = getGuideStep(manualSession.stepIndex);
      if (current && shouldAdvanceOnRouteChange(current, pathname)) {
        const nextIndex = getNextGuideStepIndex(manualSession.stepIndex);
        if (nextIndex !== null) {
          setManualSession({
            stepIndex: nextIndex,
            isReplay: manualSession.isReplay,
          });
        }
      }
    }
  }

  useEffect(() => {
    return subscribeGuideReplay(() => {
      setManualSession({ stepIndex: 0, isReplay: true });
      if (pathname !== "/belajar") {
        router.push("/belajar");
      }
    });
  }, [pathname, router]);

  const isActive = activeStepIndex !== null;
  const canDismiss = manualSession?.isReplay ?? false;
  const step = activeStepIndex !== null ? getGuideStep(activeStepIndex) : null;

  useEffect(() => {
    if (!isActive || !canDismiss) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      markDashboardGuideSeen(learnerId);
      setManualSession(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isActive, canDismiss, learnerId]);

  function navigateIfNeeded(targetStep: DashboardGuideStep) {
    if (pathname !== targetStep.route) {
      router.push(targetStep.route);
    }
  }

  function goNext() {
    if (activeStepIndex === null) return;
    const nextIndex = getNextGuideStepIndex(activeStepIndex);
    if (nextIndex === null) {
      finishGuide();
      return;
    }
    const nextStep = getGuideStep(nextIndex);
    if (!nextStep) return;
    setManualSession({ stepIndex: nextIndex, isReplay: canDismiss });
    navigateIfNeeded(nextStep);
  }

  function goPrevious() {
    if (activeStepIndex === null) return;
    const previousIndex = getPreviousGuideStepIndex(activeStepIndex);
    if (previousIndex === null) return;
    const previousStep = getGuideStep(previousIndex);
    if (!previousStep) return;
    setManualSession({ stepIndex: previousIndex, isReplay: canDismiss });
    navigateIfNeeded(previousStep);
  }

  function skipGuide() {
    markDashboardGuideSeen(learnerId);
    setManualSession(null);
  }

  function finishGuide() {
    markDashboardGuideSeen(learnerId);
    setManualSession(null);
    if (pathname !== "/belajar") {
      router.push("/belajar");
    }
  }

  return {
    isActive,
    stepIndex: activeStepIndex ?? 0,
    totalSteps: DASHBOARD_GUIDE_STEPS.length,
    step,
    canGoBack: activeStepIndex !== null && activeStepIndex > 0,
    canDismiss,
    isLastStep: activeStepIndex === DASHBOARD_GUIDE_STEPS.length - 1,
    pathname,
    goNext,
    goPrevious,
    skipGuide,
    finishGuide,
  };
}
