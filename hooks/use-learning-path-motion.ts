"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import {
  type AdvancePlan,
  type AdvanceStage,
  ENTRY_STEP_INDEX,
  type GatePhase,
  getCrossUnitStartIndex,
  getDefaultGatePhase,
  getHopKind,
  type HopKind,
  IN_PLACE_HOP_DURATION_MS,
  interpolateScrollLeft,
  isUnitUnlockAdvance,
  type MeasuredOrigin,
  measureOriginInTrack,
  parsePendingLessonCompletion,
  PATH_JUMP_DURATION_MS,
  parseSavedUnitProgress,
  resolveAdvancePlan,
  resolveGatePhase,
  resolveUnitCelebrationStage,
  shouldEnableOverlayTransition,
  shouldInitializeSavedProgress,
  UNIT_CELEBRATION_DURATION_MS,
  UNIT_UNLOCK_PAN_DELAY_MS,
  UNIT_UNLOCK_PAN_DURATION_MS,
  type UnitCelebrationStage,
} from "@/components/learn/path-geometry";
import { WIDE_LAYOUT_QUERY } from "@/lib/learning-journey";
import type { PathLesson, PathUnit } from "@/lib/learning-path";
import {
  clearPendingLessonCompletion,
  readPendingLessonCompletionRaw,
  readUnitProgressRaw,
  saveUnitProgress,
  subscribeLearningProgress,
} from "@/lib/learning-progress-storage";
import { prefersReducedMotion } from "@/lib/reduced-motion";

const PROGRESS_HOLD_DELAY_MS = 450;
const GATE_HOLD_DELAY_MS = 450;
const GATE_OPEN_DURATION_MS = 1050;
const HOP_SETTLE_MS = PATH_JUMP_DURATION_MS;
const UNIT_PROGRESS_STORAGE_PREFIX = "sapanusa:unit-progress:";

type AdvanceState = {
  runKey: string;
  stage: AdvanceStage;
};

type ManualStepState = {
  unitId: string;
  index: number;
};

type CrossUnitJumpState = {
  runId: number;
  startIndex: number;
  targetIndex: number;
  /** Posisi persis pijakan terakhir Nusa sebelum menyeberang, dalam koordinat kotak jalur unit ini. */
  origin: MeasuredOrigin | null;
  phase: "placing" | "jumping";
};

type HopState = {
  count: number;
  /** Pijakan asal lompatan terakhir, untuk menentukan arah hadap Nusa. */
  fromIndex: number;
  /** Jenis lompatan terakhir: berpindah pijakan atau lompat di tempat. */
  kind: HopKind;
};

function nextHop(fromIndex: number, toIndex: number) {
  const kind = getHopKind(fromIndex, toIndex);
  return ({ count }: HopState): HopState => ({
    count: count + 1,
    fromIndex,
    kind,
  });
}

type LearningPathMotionResult = {
  activeNusaIndex: number;
  hopCount: number;
  hopFromIndex: number;
  hopKind: HopKind;
  crossUnitOrigin: MeasuredOrigin | null;
  isPlacingCrossUnit: boolean;
  unitUnlockOrigin: MeasuredOrigin | null;
  isPlacingUnitUnlock: boolean;
  celebrationStage: UnitCelebrationStage;
  isTransitionEnabled: boolean;
  gatePhase: GatePhase;
  moveNusaToStep: (lesson: PathLesson, index: number) => void;
  centerStep: (index: number) => void;
  recordBeforeStart: () => void;
};

type LearningPathMotionParams = {
  unit: PathUnit;
  unitIndex: number;
  nusaUnitIndex: number;
  previousUnitId: string | null;
  /** Hanya unit tempat Nusa berdiri yang menjalankan animasi dan menggeser layar. */
  isNusaUnit: boolean;
  unitTestIndex: number;
  gateRef: RefObject<HTMLDivElement | null>;
  /** Titik berangkat Nusa saat menyeberang dari unit sebelumnya. */
  entryRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  nusaPedestalRef: RefObject<HTMLElement | null>;
  scrollerRef: RefObject<HTMLDivElement | null>;
  panelRefs: RefObject<Array<HTMLLIElement | null>>;
  unitLastPedestalRefs: RefObject<Record<string, HTMLLIElement | null>>;
  pedestalRefs: RefObject<Array<HTMLLIElement | null>>;
};

export function useLearningPathMotion({
  unit,
  unitIndex,
  nusaUnitIndex,
  previousUnitId,
  isNusaUnit,
  unitTestIndex,
  gateRef,
  entryRef,
  trackRef,
  nusaPedestalRef,
  scrollerRef,
  panelRefs,
  unitLastPedestalRefs,
  pedestalRefs,
}: LearningPathMotionParams): LearningPathMotionResult {
  const [advanceState, setAdvanceState] = useState<AdvanceState | null>(null);
  const [manualStep, setManualStep] = useState<ManualStepState | null>(null);
  const [crossUnitJump, setCrossUnitJump] = useState<CrossUnitJumpState | null>(
    null,
  );
  const [unitUnlockOrigin, setUnitUnlockOrigin] =
    useState<MeasuredOrigin | null>(null);
  const [isCelebratingLanding, setIsCelebratingLanding] = useState(false);
  const crossUnitRunIdRef = useRef(0);
  const hasCenteredRef = useRef(false);
  const [hop, setHop] = useState<HopState>({
    count: 0,
    fromIndex: 0,
    kind: "travel",
  });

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
  const hasUnitGate = unitTestIndex > 0;
  const defaultGatePhase = hasUnitGate
    ? getDefaultGatePhase(unit.lessons[unitTestIndex]?.status)
    : "closed";

  const advancePlan = isNusaUnit
    ? resolveAdvancePlan({
        unit,
        previousUnitId,
        pendingCompletion,
        savedProgress,
        defaultNusaIndex,
        unitTestIndex,
      })
    : null;
  const pendingUnitId = pendingCompletion?.unitId ?? null;
  const hasAdvance = advancePlan !== null;
  const isUnitUnlock = isUnitUnlockAdvance(advancePlan);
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

  // Matikan efek sorak mendarat setelah durasi selebrasi berakhir, terpisah dari efek advance agar tidak dibatalkan saat pendingCompletion dihapus.
  useEffect(() => {
    if (!isCelebratingLanding) return;
    const timer = window.setTimeout(
      () => setIsCelebratingLanding(false),
      UNIT_CELEBRATION_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [isCelebratingLanding]);

  // Tunda pembaruan sessionStorage hingga animasi selesai agar React StrictMode tidak membatalkan sekuens.
  useEffect(() => {
    if (!isNusaUnit) return;
    if (!hasAdvance && pendingUnitId !== null && pendingUnitId !== unit.id) {
      clearPendingLessonCompletion();
    }

    if (!hasAdvance || runKey === null) {
      // Baca langsung dari sessionStorage agar commit hidrasi pertama (saat getServerSnapshot masih null)
      // tidak menimpa pijakan terakhir yang sudah dipilih pengguna.
      const liveSavedProgress = parseSavedUnitProgress(
        readUnitProgressRaw(storageKey),
        unit.lessons.length,
      );
      if (
        shouldInitializeSavedProgress(liveSavedProgress, unit.completedCount)
      ) {
        saveUnitProgress(storageKey, {
          stepIndex: defaultNusaIndex,
          completedCount: unit.completedCount,
        });
      }
      return;
    }

    const originElement =
      fromIndex === ENTRY_STEP_INDEX
        ? entryRef.current
        : (pedestalRefs.current[fromIndex] ?? null);
    const targetElement = pedestalRefs.current[toIndex] ?? null;
    const gateElement = gateRef.current;

    const finishProgress = (celebrateLanding = false) => {
      clearPendingLessonCompletion();
      saveUnitProgress(storageKey, {
        stepIndex: toIndex,
        completedCount: unit.completedCount,
      });
      setManualStep(null);
      setAdvanceState(null);
      setUnitUnlockOrigin(null);
      if (celebrateLanding) setIsCelebratingLanding(true);
    };

    const isWideLayout = window.matchMedia(WIDE_LAYOUT_QUERY).matches;
    const scroller = scrollerRef.current;
    const previousPanel =
      unitIndex > 0 ? (panelRefs.current[unitIndex - 1] ?? null) : null;
    const currentPanel = panelRefs.current[unitIndex] ?? null;

    if (prefersReducedMotion()) {
      if (isWideLayout && isUnitUnlock && scroller && currentPanel) {
        scroller.scrollLeft = currentPanel.offsetLeft;
      } else {
        scrollElementToCenter(targetElement, "instant");
      }
      const frame = requestAnimationFrame(() => {
        if (isWideLayout && isUnitUnlock && scroller && currentPanel) {
          scroller.scrollLeft = currentPanel.offsetLeft;
        } else {
          scrollElementToCenter(targetElement, "instant");
        }
        finishProgress();
      });
      return () => cancelAnimationFrame(frame);
    }

    // Khusus desktop saat baru lulus Tes Unit: mulai kamera di Unit lama (pijakan Tes Unit), lalu pan halus mengikuti lompatan Nusa ke Unit baru.
    if (
      isWideLayout &&
      isUnitUnlock &&
      scroller &&
      previousPanel &&
      currentPanel
    ) {
      const previousLastPedestal = previousUnitId
        ? (unitLastPedestalRefs.current[previousUnitId] ?? null)
        : null;
      const trackElement = trackRef.current;
      const measuredOrigin =
        previousLastPedestal && trackElement
          ? measureOriginInTrack(
              previousLastPedestal.getBoundingClientRect(),
              trackElement.getBoundingClientRect(),
            )
          : null;

      scroller.scrollLeft = previousPanel.offsetLeft;
      let panFrame = 0;
      const initialFrame = requestAnimationFrame(() => {
        scroller.scrollLeft = previousPanel.offsetLeft;
        setUnitUnlockOrigin(measuredOrigin);
        setAdvanceState({ runKey, stage: "holding" });
      });

      const hopTimer = window.setTimeout(() => {
        setAdvanceState({ runKey, stage: "hopped" });
        setHop(nextHop(fromIndex, toIndex));
      }, PROGRESS_HOLD_DELAY_MS);

      const panTimer = window.setTimeout(() => {
        const fromScrollLeft = scroller.scrollLeft;
        const toScrollLeft = currentPanel.offsetLeft;
        const panStartTime = performance.now();
        scroller.dataset.panning = "true";

        const tickPan = (now: number) => {
          const progress = (now - panStartTime) / UNIT_UNLOCK_PAN_DURATION_MS;
          scroller.scrollLeft = interpolateScrollLeft(
            fromScrollLeft,
            toScrollLeft,
            progress,
          );
          if (progress < 1) {
            panFrame = requestAnimationFrame(tickPan);
          } else {
            scroller.scrollLeft = toScrollLeft;
            delete scroller.dataset.panning;
          }
        };
        panFrame = requestAnimationFrame(tickPan);
      }, PROGRESS_HOLD_DELAY_MS + UNIT_UNLOCK_PAN_DELAY_MS);

      const finishTimer = window.setTimeout(() => {
        scroller.scrollLeft = currentPanel.offsetLeft;
        delete scroller.dataset.panning;
        finishProgress(true);
      }, PROGRESS_HOLD_DELAY_MS + HOP_SETTLE_MS);

      return () => {
        cancelAnimationFrame(initialFrame);
        cancelAnimationFrame(panFrame);
        window.clearTimeout(hopTimer);
        window.clearTimeout(panTimer);
        window.clearTimeout(finishTimer);
        delete scroller.dataset.panning;
      };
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
      onHop: () => setHop(nextHop(fromIndex, toIndex)),
      onFinish: () => finishProgress(false),
    });

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [
    isNusaUnit,
    pendingUnitId,
    hasAdvance,
    isUnitUnlock,
    fromIndex,
    toIndex,
    isUnlockingUnitTest,
    runKey,
    storageKey,
    unit.id,
    unit.completedCount,
    unit.lessons.length,
    unitIndex,
    previousUnitId,
    defaultNusaIndex,
    gateRef,
    entryRef,
    trackRef,
    scrollerRef,
    panelRefs,
    unitLastPedestalRefs,
    pedestalRefs,
  ]);

  // Tempatkan Nusa di sisi masuk unit pada frame pertama, lalu lompat ke pijakan tujuan pada frame berikutnya.
  useEffect(() => {
    if (!isNusaUnit || !crossUnitJump) return;

    if (crossUnitJump.phase === "placing") {
      let secondFrame = 0;
      const firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => {
          setCrossUnitJump((current) =>
            current?.runId === crossUnitJump.runId
              ? { ...current, phase: "jumping" }
              : current,
          );
          setHop(nextHop(crossUnitJump.startIndex, crossUnitJump.targetIndex));
        });
      });
      return () => {
        cancelAnimationFrame(firstFrame);
        cancelAnimationFrame(secondFrame);
      };
    }

    const settleTimer = window.setTimeout(() => {
      setCrossUnitJump((current) =>
        current?.runId === crossUnitJump.runId ? null : current,
      );
    }, HOP_SETTLE_MS);
    return () => window.clearTimeout(settleTimer);
  }, [isNusaUnit, crossUnitJump]);

  const activeCrossUnitJump = isNusaUnit ? crossUnitJump : null;

  let resolvedIndex = defaultNusaIndex;
  if (hasAdvance) {
    resolvedIndex = activeAdvance?.stage === "hopped" ? toIndex : fromIndex;
  } else if (activeCrossUnitJump?.phase === "placing") {
    resolvedIndex = activeCrossUnitJump.startIndex;
  } else if (activeManual !== null) {
    resolvedIndex = activeManual.index;
  } else if (
    savedProgress !== null &&
    savedProgress.completedCount === unit.completedCount &&
    unit.lessons[savedProgress.stepIndex]?.status !== "locked"
  ) {
    resolvedIndex = savedProgress.stepIndex;
  }

  const maxIndex =
    activeCrossUnitJump?.phase === "placing" &&
    activeCrossUnitJump.startIndex >= unit.lessons.length
      ? activeCrossUnitJump.startIndex
      : Math.max(0, unit.lessons.length - 1);
  const minIndex =
    fromIndex === ENTRY_STEP_INDEX ||
    activeCrossUnitJump?.startIndex === ENTRY_STEP_INDEX
      ? ENTRY_STEP_INDEX
      : 0;
  const activeNusaIndex = Math.min(Math.max(minIndex, resolvedIndex), maxIndex);

  // Saat halaman dibuka tanpa animasi kemajuan, bawa pijakan Nusa ke tengah layar sekali saja.
  const activePedestal =
    isNusaUnit && !hasAdvance && activeCrossUnitJump === null
      ? activeNusaIndex
      : null;
  useEffect(() => {
    if (activePedestal === null || hasCenteredRef.current) return;
    hasCenteredRef.current = true;
    scrollElementToCenter(
      pedestalRefs.current[activePedestal] ?? null,
      "instant",
    );
  }, [activePedestal, pedestalRefs]);

  const isPlacingUnitUnlock =
    hasAdvance && isUnitUnlock && activeAdvance?.stage !== "hopped";
  const celebrationStage = resolveUnitCelebrationStage({
    isUnitUnlock,
    advanceStage: activeAdvance?.stage ?? null,
    isCelebratingLanding: isNusaUnit && isCelebratingLanding,
  });

  // Nonaktifkan transisi transform saat hidrasi, penempatan awal di pijakan asal, atau lompatan di tempat.
  const isPlacingAtOrigin =
    (hasAdvance && activeAdvance === null) ||
    activeCrossUnitJump?.phase === "placing";
  const isTransitionEnabled = shouldEnableOverlayTransition({
    isPlacingAtOrigin,
    hopCount: hop.count,
    hopKind: hop.kind,
  });
  const gatePhase = resolveGatePhase({
    isUnlockingUnitTest,
    stage: activeAdvance?.stage ?? null,
    defaultGatePhase,
  });

  function moveNusaToStep(lesson: PathLesson, index: number) {
    if (lesson.status === "locked") return;
    if (isNusaUnit && index === activeNusaIndex) return;
    clearPendingLessonCompletion();
    setAdvanceState(null);
    saveUnitProgress(storageKey, {
      stepIndex: index,
      completedCount: unit.completedCount,
    });
    setManualStep({ unitId: unit.id, index });

    if (!isNusaUnit && !prefersReducedMotion()) {
      crossUnitRunIdRef.current += 1;
      const originElement = nusaPedestalRef.current;
      const trackElement = trackRef.current;
      const origin =
        originElement && trackElement
          ? measureOriginInTrack(
              originElement.getBoundingClientRect(),
              trackElement.getBoundingClientRect(),
            )
          : null;
      setCrossUnitJump({
        runId: crossUnitRunIdRef.current,
        startIndex: getCrossUnitStartIndex(
          nusaUnitIndex,
          unitIndex,
          unit.lessons.length,
        ),
        targetIndex: index,
        origin,
        phase: "placing",
      });
      return;
    }

    setCrossUnitJump(null);
    setHop(nextHop(isNusaUnit ? activeNusaIndex : index, index));
  }

  const centerStep = useCallback(
    (index: number) => {
      const element = pedestalRefs.current[index] ?? null;
      scrollElementToCenter(
        element,
        prefersReducedMotion() ? "instant" : "smooth",
      );
    },
    [pedestalRefs],
  );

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
    hopCount: hop.count,
    hopFromIndex: hop.fromIndex,
    hopKind: hop.kind,
    crossUnitOrigin: activeCrossUnitJump?.origin ?? null,
    isPlacingCrossUnit: activeCrossUnitJump?.phase === "placing",
    unitUnlockOrigin:
      isNusaUnit && hasAdvance && isUnitUnlock ? unitUnlockOrigin : null,
    isPlacingUnitUnlock,
    celebrationStage,
    isTransitionEnabled,
    gatePhase,
    moveNusaToStep,
    centerStep,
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

  const hopSettleMs =
    getHopKind(plan.fromIndex, plan.toIndex) === "in-place"
      ? IN_PLACE_HOP_DURATION_MS
      : HOP_SETTLE_MS;

  timers.push(
    window.setTimeout(() => {
      scrollElementToCenter(targetElement, "smooth");
      onAdvance({ runKey, stage: "hopped" });
      onHop();
    }, PROGRESS_HOLD_DELAY_MS),
  );
  timers.push(
    window.setTimeout(onFinish, PROGRESS_HOLD_DELAY_MS + hopSettleMs),
  );
  return timers;
}

// Di layar lebar cukup geser kanvas mendatar; di layar sempit pijakan dibawa ke tengah layar.
function scrollElementToCenter(
  element: HTMLElement | null,
  behavior: ScrollBehavior,
) {
  if (!element || typeof window === "undefined") return;
  const isWideLayout = window.matchMedia(WIDE_LAYOUT_QUERY).matches;
  element.scrollIntoView({
    behavior,
    block: isWideLayout ? "nearest" : "center",
    inline: "center",
  });
}
