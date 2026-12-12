import { z } from "zod";
import type { LessonStatus, PathLesson, PathUnit } from "@/lib/learning-path";

export const TRAIL_WIDTH = 328;
export const PEDESTAL_HEIGHT = 54;
export const NODE_GAP = 146;
// Tambahan jarak sebelum Tes Unit agar Gapura berdiri leluasa di atas jalur.
export const UNIT_TEST_EXTRA_GAP = 86;
// Ruang atas cukup tinggi agar Nusa di step pertama tidak menabrak pita judul unit.
export const FIRST_NODE_Y = 124;
export const SPACE_BELOW_LAST_NODE = 82;
export const NODE_X_OFFSETS = [-16, 54, -54, 48, 0] as const;
export const LANDMARK_OFFSET_X = 96;
export const LANDMARK_OFFSET_Y = 46;
export const NUSA_FOOT_OFFSET_Y = 10;
// Lama satu lompatan bergambar antarpijakan, dari berdiri sampai kembali berdiri.
export const PATH_JUMP_DURATION_MS = 1100;
export const GATE_OFFSET_Y = 48;

export const STOP_PAD_RADIUS_X = 88;
export const STOP_PAD_RADIUS_Y = 28;
export const STOP_PAD_OFFSET_Y = 6;
export const STOP_CONNECTOR_START_OFFSET_Y = 4;
export const STOP_CONNECTOR_CURVE_OFFSET_Y = 12;

export type Point = { x: number; y: number };
export type HopFacing = "left" | "right";
export type SegmentStatus = "completed" | "active" | "locked";
export type GatePhase = "closed" | "opening" | "open";
export type AdvanceStage = "holding" | "opening-gate" | "hopped" | "done";

export const savedUnitProgressSchema = z.object({
  stepIndex: z.int().min(0),
  completedCount: z.int().min(0),
});

export type SavedUnitProgress = z.infer<typeof savedUnitProgressSchema>;

export function getNodeXOffset(index: number, lessons: PathLesson[]): number {
  if (lessons[index]?.isUnitTest) return 0;
  return NODE_X_OFFSETS[index % NODE_X_OFFSETS.length];
}

// Gambar lompatan menghadap kanan, jadi hanya lompatan ke kiri yang perlu dicerminkan.
export function getHopFacing(
  fromOffsetX: number,
  toOffsetX: number,
): HopFacing {
  return toOffsetX < fromOffsetX ? "left" : "right";
}

export function getLandmarkOffsetX(
  index: number,
  lessons: PathLesson[],
): number {
  const nodeOffset = getNodeXOffset(index, lessons);
  const direction = nodeOffset <= 0 ? 1 : -1;
  return nodeOffset + direction * LANDMARK_OFFSET_X;
}

export function buildNodePoints(lessons: PathLesson[]): Point[] {
  let currentY = FIRST_NODE_Y;
  return lessons.map((lesson, index) => {
    if (index > 0) {
      currentY += NODE_GAP + (lesson.isUnitTest ? UNIT_TEST_EXTRA_GAP : 0);
    }
    return {
      x: TRAIL_WIDTH / 2 + getNodeXOffset(index, lessons),
      y: currentY,
    };
  });
}

// Kurva S antarnode: titik kendali sejajar vertikal di tengah jarak dua node.
export function buildSegmentPath(previous: Point, point: Point): string {
  const middleY = (previous.y + point.y) / 2;
  return `M ${previous.x} ${previous.y} C ${previous.x} ${middleY} ${point.x} ${middleY} ${point.x} ${point.y}`;
}

export function getSegmentStatus(
  from: PathLesson,
  to: PathLesson,
): SegmentStatus {
  if (from.status === "completed" && to.status === "completed") {
    return "completed";
  }
  if (from.status === "completed" && to.status === "current") {
    return "active";
  }
  return "locked";
}

export function getUnitGatePosition(
  points: Point[],
  lessons: PathLesson[],
  unitTestIndex: number,
): { offsetX: number; top: number } {
  const previousOffset = getNodeXOffset(unitTestIndex - 1, lessons);
  const targetOffset = getNodeXOffset(unitTestIndex, lessons);
  const middleY = (points[unitTestIndex - 1].y + points[unitTestIndex].y) / 2;

  return {
    offsetX: (previousOffset + targetOffset) / 2,
    top: middleY - GATE_OFFSET_Y,
  };
}

export function parseSavedUnitProgress(
  raw: string | null,
  lessonCount: number,
): SavedUnitProgress | null {
  if (!raw) return null;
  try {
    const parsed = savedUnitProgressSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || parsed.data.stepIndex >= lessonCount) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

type ResolveNusaIndexParams = {
  manualStepIndex: number | null;
  advanceStage: AdvanceStage | null;
  shouldPlayAdvance: boolean;
  previousStepIndex: number;
  savedProgress: SavedUnitProgress | null;
  unit: PathUnit;
  defaultNusaIndex: number;
  maxIndex: number;
};

export function resolveNusaIndex({
  manualStepIndex,
  advanceStage,
  shouldPlayAdvance,
  previousStepIndex,
  savedProgress,
  unit,
  defaultNusaIndex,
  maxIndex,
}: ResolveNusaIndexParams): number {
  let rawIndex = defaultNusaIndex;

  if (manualStepIndex !== null) {
    rawIndex = manualStepIndex;
  } else if (shouldPlayAdvance) {
    rawIndex = advanceStage === "hopped" ? defaultNusaIndex : previousStepIndex;
  } else if (
    savedProgress !== null &&
    savedProgress.completedCount === unit.completedCount &&
    unit.lessons[savedProgress.stepIndex]?.status !== "locked"
  ) {
    rawIndex = savedProgress.stepIndex;
  }

  return Math.min(Math.max(0, rawIndex), maxIndex);
}

export function resolveGatePhase({
  isUnlockingUnitTest,
  stage,
  defaultGatePhase,
}: {
  isUnlockingUnitTest: boolean;
  stage: AdvanceStage | null;
  defaultGatePhase: GatePhase;
}): GatePhase {
  if (!isUnlockingUnitTest) return defaultGatePhase;
  if (stage === "opening-gate") return "opening";
  if (stage === "hopped" || stage === "done") return "open";
  return "closed";
}

export function getDefaultGatePhase(
  unitTestStatus: LessonStatus | undefined,
): GatePhase {
  return unitTestStatus && unitTestStatus !== "locked" ? "open" : "closed";
}

export type AdvanceScrollTarget = "gate" | "pedestal";

export const PENDING_COMPLETION_STORAGE_KEY =
  "sapanusa:pending-lesson-completion";

export const pendingLessonCompletionSchema = z.object({
  unitId: z.string().min(1),
  lessonId: z.string().min(1),
  isFirstCompletion: z.boolean().default(false),
});

export type PendingLessonCompletion = z.infer<
  typeof pendingLessonCompletionSchema
>;

export type AdvancePlan = {
  fromIndex: number;
  toIndex: number;
  isUnlockingUnitTest: boolean;
};

export function parsePendingLessonCompletion(
  raw: string | null,
): PendingLessonCompletion | null {
  if (!raw) return null;
  try {
    const parsed = pendingLessonCompletionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function resolveAdvancePlan({
  unit,
  pendingCompletion,
  savedProgress,
  defaultNusaIndex,
  unitTestIndex,
}: {
  unit: PathUnit;
  pendingCompletion: PendingLessonCompletion | null;
  savedProgress: SavedUnitProgress | null;
  defaultNusaIndex: number;
  unitTestIndex: number;
}): AdvancePlan | null {
  const hasUnitGate = unitTestIndex > 0;
  const isUnitTestNewlyCurrent =
    hasUnitGate &&
    defaultNusaIndex === unitTestIndex &&
    unit.lessons[unitTestIndex]?.status === "current";

  if (pendingCompletion !== null && pendingCompletion.unitId === unit.id) {
    const completedIndex = unit.lessons.findIndex(
      (lesson) => lesson.id === pendingCompletion.lessonId,
    );
    if (completedIndex !== -1) {
      const isNewProgress =
        pendingCompletion.isFirstCompletion ||
        (savedProgress !== null &&
          unit.completedCount > savedProgress.completedCount);
      const toIndex = isNewProgress ? defaultNusaIndex : completedIndex;
      return {
        fromIndex: completedIndex,
        toIndex,
        isUnlockingUnitTest: isNewProgress && isUnitTestNewlyCurrent,
      };
    }
  }

  if (
    savedProgress !== null &&
    unit.completedCount > savedProgress.completedCount &&
    defaultNusaIndex > 0
  ) {
    return {
      fromIndex: Math.max(0, defaultNusaIndex - 1),
      toIndex: defaultNusaIndex,
      isUnlockingUnitTest: isUnitTestNewlyCurrent,
    };
  }

  return null;
}

export function resolveAdvanceScrollTarget(
  shouldPlayAdvance: boolean,
  isUnlockingUnitTest: boolean,
): AdvanceScrollTarget | null {
  if (!shouldPlayAdvance) return null;
  return isUnlockingUnitTest ? "gate" : "pedestal";
}

/** Hitung posisi scroll vertical agar pusat elemen berada tepat di tengah layar. */
export function getCenteredScrollTop({
  scrollY,
  elementTop,
  elementHeight,
  viewportHeight,
}: {
  scrollY: number;
  elementTop: number;
  elementHeight: number;
  viewportHeight: number;
}): number {
  return Math.max(
    0,
    scrollY + elementTop + elementHeight / 2 - viewportHeight / 2,
  );
}
