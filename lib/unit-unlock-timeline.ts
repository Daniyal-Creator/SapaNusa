import {
  type AdvanceStage,
  CROSS_UNIT_JUMP_DURATION_MS,
  interpolateScrollLeft,
  UNIT_UNCOVER_DURATION_MS,
  UNIT_UNLOCK_PAN_DELAY_MS,
  UNIT_UNLOCK_PAN_DURATION_MS,
} from "@/components/learn/path-geometry";

const LEAVE_NUSA_DELAY_MS = 700;
const VISIT_PAN_DURATION_MS = 1000;
// Jeda supaya mata sempat menangkap gembok atau Nusa sebelum adegan berikutnya.
const SETTLE_DELAY_MS = 350;
const COMPACT_LOCK_DELAY_MS = 600;

/** Saat setiap adegan pembukaan unit di jalur mendatar dimulai, dihitung dari awal animasi. */
export const WIDE_UNLOCK_SCHEDULE = buildWideSchedule();

function buildWideSchedule() {
  const visitUnitAt = LEAVE_NUSA_DELAY_MS;
  const uncoverAt = visitUnitAt + VISIT_PAN_DURATION_MS + SETTLE_DELAY_MS;
  const returnToNusaAt = uncoverAt + UNIT_UNCOVER_DURATION_MS;
  const hopAt = returnToNusaAt + VISIT_PAN_DURATION_MS + SETTLE_DELAY_MS;
  return {
    visitUnitAt,
    uncoverAt,
    returnToNusaAt,
    hopAt,
    followNusaAt: hopAt + UNIT_UNLOCK_PAN_DELAY_MS,
    finishAt: hopAt + CROSS_UNIT_JUMP_DURATION_MS,
  };
}

type UnlockCallbacks = {
  onStage: (stage: AdvanceStage) => void;
  onFinish: () => void;
};

type WideUnitUnlockParams = UnlockCallbacks & {
  scroller: HTMLElement;
  /** Geseran kanvas saat unit lama, tempat Nusa berdiri, tampil penuh. */
  previousScrollLeft: number;
  unlockedScrollLeft: number;
  onHop: () => void;
};

/** Jalur mendatar: tengok unit baru, buka awannya, kembali ke Nusa, lalu ikuti lompatannya. Mengembalikan fungsi pembatal. */
export function playWideUnitUnlock({
  scroller,
  previousScrollLeft,
  unlockedScrollLeft,
  onStage,
  onHop,
  onFinish,
}: WideUnitUnlockParams): () => void {
  let panFrame = 0;
  const panTo = (scrollLeft: number, durationMs: number) => {
    cancelAnimationFrame(panFrame);
    const fromScrollLeft = scroller.scrollLeft;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      scroller.scrollLeft = interpolateScrollLeft(
        fromScrollLeft,
        scrollLeft,
        progress,
      );
      if (progress < 1) panFrame = requestAnimationFrame(tick);
    };
    panFrame = requestAnimationFrame(tick);
  };

  // Tanda ini mematikan scroll snap selama kamera digerakkan oleh animasi.
  scroller.dataset.panning = "true";
  scroller.scrollLeft = previousScrollLeft;
  const initialFrame = requestAnimationFrame(() => {
    scroller.scrollLeft = previousScrollLeft;
    onStage("holding");
  });

  const schedule = WIDE_UNLOCK_SCHEDULE;
  const cancelTimers = runSchedule([
    [
      schedule.visitUnitAt,
      () => panTo(unlockedScrollLeft, VISIT_PAN_DURATION_MS),
    ],
    [schedule.uncoverAt, () => onStage("uncovering-unit")],
    [
      schedule.returnToNusaAt,
      () => {
        onStage("unit-uncovered");
        panTo(previousScrollLeft, VISIT_PAN_DURATION_MS);
      },
    ],
    [
      schedule.hopAt,
      () => {
        onStage("hopped");
        onHop();
      },
    ],
    [
      schedule.followNusaAt,
      () => panTo(unlockedScrollLeft, UNIT_UNLOCK_PAN_DURATION_MS),
    ],
    [
      schedule.finishAt,
      () => {
        scroller.scrollLeft = unlockedScrollLeft;
        onFinish();
      },
    ],
  ]);

  return () => {
    cancelAnimationFrame(initialFrame);
    cancelAnimationFrame(panFrame);
    cancelTimers();
    delete scroller.dataset.panning;
  };
}

type CompactUnitUnlockParams = UnlockCallbacks & {
  showLock: () => void;
};

/** Jalur tegak: buka awan unit baru, lalu Nusa langsung bersorak di pijakan pertamanya. Mengembalikan fungsi pembatal. */
export function playCompactUnitUnlock({
  showLock,
  onStage,
  onFinish,
}: CompactUnitUnlockParams): () => void {
  const initialFrame = requestAnimationFrame(() => {
    showLock();
    onStage("holding");
  });
  const cancelTimers = runSchedule([
    [COMPACT_LOCK_DELAY_MS, () => onStage("uncovering-unit")],
    [COMPACT_LOCK_DELAY_MS + UNIT_UNCOVER_DURATION_MS, onFinish],
  ]);

  return () => {
    cancelAnimationFrame(initialFrame);
    cancelTimers();
  };
}

function runSchedule(steps: Array<[delayMs: number, run: () => void]>) {
  const timers = steps.map(([delayMs, run]) => window.setTimeout(run, delayMs));
  return () => timers.forEach((timer) => window.clearTimeout(timer));
}
