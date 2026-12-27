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
  CROSS_UNIT_JUMP_DURATION_MS,
  ENTRY_STEP_INDEX,
  type GatePhase,
  getCrossUnitStartIndex,
  getDefaultGatePhase,
  getHopDurationMs,
  getHopKind,
  type HopKind,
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
  resolveUnitCoverPhase,
  type UnitCelebrationStage,
  type UnitCoverPhase,
} from "@/components/learn/path-geometry";
import { getPanelScrollLeft, WIDE_LAYOUT_QUERY } from "@/lib/learning-journey";
import type { PathLesson, PathUnit } from "@/lib/learning-path";
import {
  clearPendingLessonCompletion,
  readPendingLessonCompletionRaw,
  readUnitProgressRaw,
  saveUnitProgress,
  subscribeLearningProgress,
} from "@/lib/learning-progress-storage";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import {
  playCompactUnitUnlock,
  playWideUnitUnlock,
} from "@/lib/unit-unlock-timeline";

const PROGRESS_HOLD_DELAY_MS = 450;
const GATE_HOLD_DELAY_MS = 450;
const GATE_OPEN_DURATION_MS = 1050;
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

function nextHop(
  fromIndex: number,
  toIndex: number,
  kind = getHopKind(fromIndex, toIndex),
) {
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
  coverPhase: UnitCoverPhase;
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
  isWideLayout: boolean;
  /** Tes Unit unit ini baru lulus dan Nusa bersorak sambil menunggu unit berikutnya dibuka. */
  isAwaitingNextUnit: boolean;
  unitTestIndex: number;
  gateRef: RefObject<HTMLDivElement | null>;
  /** Titik berangkat Nusa saat menyeberang dari unit sebelumnya. */
  entryRef: RefObject<HTMLDivElement | null>;
  /** Gembok penutup unit, pusat perhatian layar sempit saat unit dibuka. */
  coverLockRef: RefObject<HTMLDivElement | null>;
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
  isWideLayout,
  isAwaitingNextUnit,
  unitTestIndex,
  gateRef,
  entryRef,
  coverLockRef,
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

  const canAdvance = isNusaUnit && !isAwaitingNextUnit;
  const advancePlan = canAdvance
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

    const scroller = scrollerRef.current;
    const previousPanel =
      unitIndex > 0 ? (panelRefs.current[unitIndex - 1] ?? null) : null;
    const currentPanel = panelRefs.current[unitIndex] ?? null;

    if (prefersReducedMotion()) {
      if (isWideLayout && isUnitUnlock && scroller && currentPanel) {
        scroller.scrollLeft = getPanelScrollLeft(scroller, currentPanel);
      } else {
        scrollElementToCenter(targetElement, "instant");
      }
      const frame = requestAnimationFrame(() => {
        if (isWideLayout && isUnitUnlock && scroller && currentPanel) {
          scroller.scrollLeft = getPanelScrollLeft(scroller, currentPanel);
        } else {
          scrollElementToCenter(targetElement, "instant");
        }
        finishProgress();
      });
      return () => cancelAnimationFrame(frame);
    }

    if (isUnitUnlock && isWideLayout) {
      if (!scroller || !previousPanel || !currentPanel) return;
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

      return playWideUnitUnlock({
        scroller,
        previousScrollLeft: getPanelScrollLeft(scroller, previousPanel),
        unlockedScrollLeft: getPanelScrollLeft(scroller, currentPanel),
        onStage: (stage) => {
          if (stage === "holding") setUnitUnlockOrigin(measuredOrigin);
          setAdvanceState({ runKey, stage });
        },
        onHop: () => setHop(nextHop(fromIndex, toIndex, "cross-unit")),
        onFinish: () => finishProgress(true),
      });
    }

    if (isUnitUnlock) {
      return playCompactUnitUnlock({
        showLock: () => scrollElementToCenter(coverLockRef.current, "instant"),
        onStage: (stage) => setAdvanceState({ runKey, stage }),
        onFinish: () => {
          scrollElementToCenter(targetElement, "smooth");
          setHop(nextHop(toIndex, toIndex));
          finishProgress(true);
        },
      });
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
    isWideLayout,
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
    coverLockRef,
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
          setHop(
            nextHop(
              crossUnitJump.startIndex,
              crossUnitJump.targetIndex,
              "cross-unit",
            ),
          );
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
    }, CROSS_UNIT_JUMP_DURATION_MS);
    return () => window.clearTimeout(settleTimer);
  }, [isNusaUnit, crossUnitJump]);

  const activeCrossUnitJump = isNusaUnit ? crossUnitJump : null;

  let resolvedIndex = defaultNusaIndex;
  if (hasAdvance) {
    // Di layar sempit Nusa sudah menunggu di balik awan pada pijakan pertama unit baru.
    const isAlreadyThere = isUnitUnlock && !isWideLayout;
    resolvedIndex =
      isAlreadyThere || activeAdvance?.stage === "hopped" ? toIndex : fromIndex;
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

  // Bawa Nusa yang bersorak ke tengah layar supaya tombol pembuka unit di bawahnya ikut terlihat.
  useEffect(() => {
    if (!isAwaitingNextUnit) return;
    scrollElementToCenter(pedestalRefs.current.at(-1) ?? null, "instant");
  }, [isAwaitingNextUnit, pedestalRefs]);

  const isPlacingUnitUnlock =
    hasAdvance && isUnitUnlock && activeAdvance?.stage !== "hopped";
  const celebrationStage = resolveUnitCelebrationStage({
    isUnitUnlock,
    advanceStage: activeAdvance?.stage ?? null,
    isCelebratingLanding:
      isAwaitingNextUnit || (isNusaUnit && isCelebratingLanding),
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
  const coverPhase = resolveUnitCoverPhase({
    unitStatus: unit.status,
    isUnitUnlock,
    stage: activeAdvance?.stage ?? null,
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
    coverPhase,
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
        GATE_HOLD_DELAY_MS + GATE_OPEN_DURATION_MS + PATH_JUMP_DURATION_MS,
      ),
    );
    return timers;
  }

  const hopSettleMs = getHopDurationMs(
    getHopKind(plan.fromIndex, plan.toIndex),
  );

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
