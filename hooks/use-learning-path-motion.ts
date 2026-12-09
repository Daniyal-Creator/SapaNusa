"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import {
  type AdvancePlan,
  type AdvanceStage,
  type GatePhase,
  getDefaultGatePhase,
  parsePendingLessonCompletion,
  parseSavedUnitProgress,
  resolveAdvancePlan,
  resolveGatePhase,
} from "@/components/learn/path-geometry";
import type { PathLesson, PathUnit } from "@/lib/learning-path";
import {
  clearPendingLessonCompletion,
  readPendingLessonCompletionRaw,
  readUnitProgressRaw,
  saveUnitProgress,
  subscribeLearningProgress,
} from "@/lib/learning-progress-storage";

const PROGRESS_HOLD_DELAY_MS = 450;
const GATE_HOLD_DELAY_MS = 450;
const GATE_OPEN_DURATION_MS = 1050;
const HOP_SETTLE_MS = 650;
const UNIT_PROGRESS_STORAGE_PREFIX = "sapanusa:unit-progress:";

type AdvanceState = {
  runKey: string;
  stage: AdvanceStage;
};

type ManualStepState = {
  unitId: string;
  index: number;
};

type LearningPathMotionResult = {
  activeNusaIndex: number;
  hopCount: number;
  isTransitionEnabled: boolean;
  isCelebratingProgress: boolean;
  isUnitCompleted: boolean;
  gatePhase: GatePhase;
  moveNusaToStep: (lesson: PathLesson, index: number) => void;
  recordBeforeStart: () => void;
};

export function useLearningPathMotion(
  unit: PathUnit,
  unitTestIndex: number,
  gateRef: RefObject<HTMLDivElement | null>,
  pedestalRefs: RefObject<Array<HTMLLIElement | null>>,
): LearningPathMotionResult {
  const [advanceState, setAdvanceState] = useState<AdvanceState | null>(null);
  const [manualStep, setManualStep] = useState<ManualStepState | null>(null);
  const [hopCount, setHopCount] = useState(0);

  const storageKey = `${UNIT_PROGRESS_STORAGE_PREFIX}${unit.id}`;
  // Baca sessionStorage secara reaktif di klien agar state tetap sinkron saat Next <Activity> dihidupkan kembali.
  const rawSavedProgress = useSyncExternalStore(
    subscribeLearningProgress,
    () => readUnitProgressRaw(storageKey),
    () => null,
  );
  const rawPendingCompletion = useSyncExternalStore(
    subscribeLearningProgress,
    readPendingLessonCompletionRaw,
    () => null,
  );

  const savedProgress = parseSavedUnitProgress(
    rawSavedProgress,
    unit.lessons.length,
  );
  const pendingCompletion = parsePendingLessonCompletion(rawPendingCompletion);

  const currentIndex = unit.lessons.findIndex(
    (lesson) => lesson.status === "current",
  );
  const defaultNusaIndex =
    currentIndex === -1 ? Math.max(0, unit.lessons.length - 1) : currentIndex;
  const isUnitCompleted = currentIndex === -1;
  const hasUnitGate = unitTestIndex > 0;
  const defaultGatePhase = hasUnitGate
    ? getDefaultGatePhase(unit.lessons[unitTestIndex]?.status)
    : "closed";

  const advancePlan = resolveAdvancePlan({
    unit,
    pendingCompletion,
    savedProgress,
    defaultNusaIndex,
    unitTestIndex,
  });
  const pendingUnitId = pendingCompletion?.unitId ?? null;
  const hasAdvance = advancePlan !== null;
  const fromIndex = advancePlan?.fromIndex ?? -1;
  const toIndex = advancePlan?.toIndex ?? -1;
  const isUnlockingUnitTest = advancePlan?.isUnlockingUnitTest ?? false;
  const runKey =
    advancePlan === null
      ? null
      : `${unit.id}:${unit.completedCount}:${pendingCompletion?.lessonId ?? "progress"}:${pendingCompletion?.isFirstCompletion ? "new" : "repeat"}`;
  const activeAdvance =
    runKey !== null && advanceState?.runKey === runKey ? advanceState : null;
  const activeManual = manualStep?.unitId === unit.id ? manualStep : null;

  // Tunda pembaruan sessionStorage hingga animasi selesai agar React StrictMode tidak membatalkan sekuens.
  useEffect(() => {
    if (pendingUnitId !== null && pendingUnitId !== unit.id) {
      clearPendingLessonCompletion();
    }

    if (!hasAdvance || runKey === null) {
      if (rawSavedProgress === null) {
        saveUnitProgress(storageKey, {
          stepIndex: defaultNusaIndex,
          completedCount: unit.completedCount,
        });
      }
      return;
    }

    const originElement = pedestalRefs.current[fromIndex] ?? null;
    const targetElement = pedestalRefs.current[toIndex] ?? null;
    const gateElement = gateRef.current;

    const finishProgress = () => {
      clearPendingLessonCompletion();
      saveUnitProgress(storageKey, {
        stepIndex: toIndex,
        completedCount: unit.completedCount,
      });
      setManualStep(null);
      setAdvanceState(null);
    };

    if (prefersReducedMotion()) {
      scrollElementToCenter(targetElement, "instant");
      const frame = requestAnimationFrame(() => {
        scrollElementToCenter(targetElement, "instant");
        finishProgress();
      });
      return () => cancelAnimationFrame(frame);
    }

    scrollElementToCenter(originElement, "instant");
    const frame = requestAnimationFrame(() => {
      // Pastikan posisi tetap di pijakan asal setelah ScrollHandler Next.js selesai berkomitmen.
      scrollElementToCenter(originElement, "instant");
      setAdvanceState({ runKey, stage: "holding" });
    });

    const timers = scheduleAdvanceChoreography({
      runKey,
      plan: { fromIndex, toIndex, isUnlockingUnitTest },
      gateElement,
      targetElement,
      onAdvance: setAdvanceState,
      onHop: () => setHopCount((count) => count + 1),
      onFinish: finishProgress,
    });

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [
    pendingUnitId,
    hasAdvance,
    fromIndex,
    toIndex,
    isUnlockingUnitTest,
    runKey,
    rawSavedProgress,
    storageKey,
    unit.id,
    unit.completedCount,
    defaultNusaIndex,
    gateRef,
    pedestalRefs,
  ]);

  let resolvedIndex = defaultNusaIndex;
  if (hasAdvance) {
    resolvedIndex = activeAdvance?.stage === "hopped" ? toIndex : fromIndex;
  } else if (activeManual !== null) {
    resolvedIndex = activeManual.index;
  } else if (
    savedProgress !== null &&
    savedProgress.completedCount === unit.completedCount &&
    unit.lessons[savedProgress.stepIndex]?.status !== "locked"
  ) {
    resolvedIndex = savedProgress.stepIndex;
  }

  const maxIndex = Math.max(0, unit.lessons.length - 1);
  const activeNusaIndex = Math.min(Math.max(0, resolvedIndex), maxIndex);

  // Nonaktifkan transisi transform hanya pada frame penempatan awal di pijakan asal.
  const isPlacingAtOrigin = hasAdvance && activeAdvance === null;
  const isTransitionEnabled = !isPlacingAtOrigin;
  const isCelebratingProgress = hasAdvance;
  const gatePhase = resolveGatePhase({
    isUnlockingUnitTest,
    stage: activeAdvance?.stage ?? null,
    defaultGatePhase,
  });

  function moveNusaToStep(lesson: PathLesson, index: number) {
    if (lesson.status === "locked" || index === activeNusaIndex) return;
    clearPendingLessonCompletion();
    setAdvanceState(null);
    saveUnitProgress(storageKey, {
      stepIndex: index,
      completedCount: unit.completedCount,
    });
    setManualStep({ unitId: unit.id, index });
    setHopCount((count) => count + 1);
  }

  function recordBeforeStart() {
    setManualStep(null);
    setAdvanceState(null);
    clearPendingLessonCompletion();
    saveUnitProgress(storageKey, {
      stepIndex: activeNusaIndex,
      completedCount: unit.completedCount,
    });
  }

  return {
    activeNusaIndex,
    hopCount,
    isTransitionEnabled,
    isCelebratingProgress,
    isUnitCompleted,
    gatePhase,
    moveNusaToStep,
    recordBeforeStart,
  };
}

type ScheduleChoreographyParams = {
  runKey: string;
  plan: AdvancePlan;
  gateElement: HTMLDivElement | null;
  targetElement: HTMLLIElement | null;
  onAdvance: (state: AdvanceState) => void;
  onHop: () => void;
  onFinish: () => void;
};

function scheduleAdvanceChoreography({
  runKey,
  plan,
  gateElement,
  targetElement,
  onAdvance,
  onHop,
  onFinish,
}: ScheduleChoreographyParams): number[] {
  const timers: number[] = [];

  if (plan.isUnlockingUnitTest) {
    timers.push(
      window.setTimeout(() => {
        scrollElementToCenter(gateElement ?? targetElement, "smooth");
        onAdvance({ runKey, stage: "opening-gate" });
      }, GATE_HOLD_DELAY_MS),
    );
    timers.push(
      window.setTimeout(() => {
        scrollElementToCenter(targetElement, "smooth");
        onAdvance({ runKey, stage: "hopped" });
        onHop();
      }, GATE_HOLD_DELAY_MS + GATE_OPEN_DURATION_MS),
    );
    timers.push(
      window.setTimeout(
        onFinish,
        GATE_HOLD_DELAY_MS + GATE_OPEN_DURATION_MS + HOP_SETTLE_MS,
      ),
    );
    return timers;
  }

  timers.push(
    window.setTimeout(() => {
      scrollElementToCenter(targetElement, "smooth");
      onAdvance({ runKey, stage: "hopped" });
      onHop();
    }, PROGRESS_HOLD_DELAY_MS),
  );
  timers.push(
    window.setTimeout(onFinish, PROGRESS_HOLD_DELAY_MS + HOP_SETTLE_MS),
  );
  return timers;
}

function scrollElementToCenter(
  element: HTMLElement | null,
  behavior: ScrollBehavior,
) {
  if (!element || typeof window === "undefined") return;
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return;
  const targetTop =
    window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
  window.scrollTo({
    top: Math.max(0, targetTop),
    behavior,
  });
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
