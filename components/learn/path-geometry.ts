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
// Lompatan berganti unit menempuh hampir selebar layar, jadi dibuat lebih lambat agar nyaman diikuti mata.
export const CROSS_UNIT_JUMP_DURATION_MS = 2400;
// Lama satu lompatan di tempat pada pijakan yang sama, selaras dengan animate-nusa-hop.
export const IN_PLACE_HOP_DURATION_MS = 550;
// Penyelarasan geser kamera layar lebar saat Nusa melompat membuka unit baru setelah Tes Unit.
export const UNIT_UNLOCK_PAN_DELAY_MS = 400;
export const UNIT_UNLOCK_PAN_DURATION_MS = 1800;
export const UNIT_CELEBRATION_DURATION_MS = 1850;
// Lama gembok terbuka sampai awan terakhir menyingkir, selaras dengan locked-unit-cover.module.css.
export const UNIT_UNCOVER_DURATION_MS = 3000;
export const GATE_OFFSET_Y = 48;

export const STOP_PAD_RADIUS_X = 88;
export const STOP_PAD_RADIUS_Y = 28;
export const STOP_PAD_OFFSET_Y = 6;
export const STOP_CONNECTOR_START_OFFSET_Y = 4;
export const STOP_CONNECTOR_CURVE_OFFSET_Y = 12;

/** Pijakan semu di luar unit tempat Nusa berangkat saat menyeberang dari unit sebelumnya. */
export const ENTRY_STEP_INDEX = -1;

export type Point = { x: number; y: number };
export type MeasuredOrigin = {
  compact: { offsetX: number; y: number };
  wide: Point;
};
export type HopFacing = "left" | "right";
/** Berpindah pijakan dalam satu unit, menyeberang ke unit lain, atau lompat di tempat. */
export type HopKind = "travel" | "cross-unit" | "in-place";
export type SegmentStatus = "completed" | "active" | "locked";
export type GatePhase = "closed" | "opening" | "open";
export type AdvanceStage =
  | "holding"
  | "opening-gate"
  | "uncovering-unit"
  | "unit-uncovered"
  | "hopped"
  | "done";
/** Awan dan rantai penutup unit: terkunci, sedang dibuka, atau sudah tidak ada. */
export type UnitCoverPhase = "locked" | "unlocking" | "hidden";
export type UnitCelebrationStage = "idle" | "leaping" | "landed";

export const savedUnitProgressSchema = z.object({
  stepIndex: z.int().min(0),
  completedCount: z.int().min(0),
});

export type SavedUnitProgress = z.infer<typeof savedUnitProgressSchema>;

export function getNodeXOffset(index: number, lessons: PathLesson[]): number {
  if (
    index === ENTRY_STEP_INDEX ||
    index >= lessons.length ||
    lessons[index]?.isUnitTest
  ) {
    return 0;
  }
  return NODE_X_OFFSETS[index % NODE_X_OFFSETS.length];
}

// Gambar lompatan menghadap kanan, jadi hanya lompatan ke kiri yang perlu dicerminkan.
export function getHopFacing(
  fromOffsetX: number,
  toOffsetX: number,
): HopFacing {
  return toOffsetX < fromOffsetX ? "left" : "right";
}

// Animasi berpindah pijakan hanya dipakai saat pijakan berubah; pijakan yang sama cukup lompat di tempat.
export function getHopKind(fromIndex: number, toIndex: number): HopKind {
  return fromIndex === toIndex ? "in-place" : "travel";
}

export function getHopDurationMs(hopKind: HopKind): number {
  if (hopKind === "in-place") return IN_PLACE_HOP_DURATION_MS;
  return hopKind === "cross-unit"
    ? CROSS_UNIT_JUMP_DURATION_MS
    : PATH_JUMP_DURATION_MS;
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

// Jangan timpa pijakan tersimpan saat hidrasi; inisialisasi hanya bila storage kosong/rusak atau mundur.
export function shouldInitializeSavedProgress(
  liveSavedProgress: SavedUnitProgress | null,
  completedCount: number,
): boolean {
  return (
    liveSavedProgress === null ||
    liveSavedProgress.completedCount > completedCount
  );
}

// Transisi posisi overlay hanya aktif saat Nusa benar-benar melompat ke pijakan lain.
export function shouldEnableOverlayTransition({
  isPlacingAtOrigin,
  hopCount,
  hopKind,
}: {
  isPlacingAtOrigin: boolean;
  hopCount: number;
  hopKind: HopKind;
}): boolean {
  return !isPlacingAtOrigin && hopCount > 0 && hopKind !== "in-place";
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
  previousUnitId,
  pendingCompletion,
  savedProgress,
  defaultNusaIndex,
  unitTestIndex,
}: {
  unit: PathUnit;
  /** Unit sebelum unit ini di Jalur Belajar; null untuk unit pertama. */
  previousUnitId: string | null;
  pendingCompletion: PendingLessonCompletion | null;
  savedProgress: SavedUnitProgress | null;
  defaultNusaIndex: number;
  unitTestIndex: number;
}): AdvancePlan | null {
  if (isArrivingFromPreviousUnit({ unit, previousUnitId, pendingCompletion })) {
    return {
      fromIndex: ENTRY_STEP_INDEX,
      toIndex: 0,
      isUnlockingUnitTest: false,
    };
  }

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

// Tes Unit sebelumnya baru lulus, jadi Nusa menyeberang dari unit lama ke pijakan pertama unit ini.
export function isArrivingFromPreviousUnit({
  unit,
  previousUnitId,
  pendingCompletion,
}: {
  unit: PathUnit;
  previousUnitId: string | null;
  pendingCompletion: PendingLessonCompletion | null;
}): boolean {
  return (
    previousUnitId !== null &&
    pendingCompletion !== null &&
    pendingCompletion.isFirstCompletion &&
    pendingCompletion.unitId === previousUnitId &&
    unit.lessons[0]?.status === "current"
  );
}

export function resolveAdvanceScrollTarget(
  shouldPlayAdvance: boolean,
  isUnlockingUnitTest: boolean,
): AdvanceScrollTarget | null {
  if (!shouldPlayAdvance) return null;
  return isUnlockingUnitTest ? "gate" : "pedestal";
}

/** Benar bila rencana kemajuan adalah lompatan pembukaan unit baru setelah lulus Tes Unit sebelumnya. */
export function isUnitUnlockAdvance(plan: AdvancePlan | null): boolean {
  return (
    plan !== null && plan.fromIndex === ENTRY_STEP_INDEX && plan.toIndex === 0
  );
}

/** Unit yang baru terbuka tetap tertutup awan sampai animasi membukanya selesai diputar. */
export function resolveUnitCoverPhase({
  unitStatus,
  isUnitUnlock,
  stage,
}: {
  unitStatus: LessonStatus;
  isUnitUnlock: boolean;
  stage: AdvanceStage | null;
}): UnitCoverPhase {
  if (unitStatus === "locked") return "locked";
  if (!isUnitUnlock) return "hidden";
  if (stage === null || stage === "holding") return "locked";
  return stage === "uncovering-unit" ? "unlocking" : "hidden";
}

/** Kurva perlambatan halus untuk menggeser kanvas mengikuti lompatan Nusa antarunit. */
export function easeInOutCubic(progress: number): number {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/** Posisi scrollLeft kanvas pada progres 0–1 selama kamera mengikuti lompatan Nusa. */
export function interpolateScrollLeft(
  fromScrollLeft: number,
  toScrollLeft: number,
  progress: number,
): number {
  return (
    fromScrollLeft + (toScrollLeft - fromScrollLeft) * easeInOutCubic(progress)
  );
}

/** Tahap efek dramatis bahagia saat membuka unit baru: kilau saat melayang, lalu letupan & sorak saat mendarat. */
export function resolveUnitCelebrationStage({
  isUnitUnlock,
  advanceStage,
  isCelebratingLanding,
}: {
  isUnitUnlock: boolean;
  advanceStage: AdvanceStage | null;
  isCelebratingLanding: boolean;
}): UnitCelebrationStage {
  if (isCelebratingLanding) return "landed";
  if (isUnitUnlock && advanceStage === "hopped") return "leaping";
  return "idle";
}

// Jalur mendatar untuk layar lebar: sumbu utama x (kiri ke kanan), kelokan lebar di sumbu y.
export const HORIZONTAL_TRACK_HEIGHT = 440;
export const HORIZONTAL_BASELINE_Y = 236;
export const HORIZONTAL_NODE_GAP = 178;
export const HORIZONTAL_UNIT_TEST_EXTRA_GAP = 96;
export const HORIZONTAL_FIRST_NODE_X = 82;
// Sama dengan jarak masuk unit berikutnya, jadi pijakan semu tepat berada di tepi masuk unit ini.
export const HORIZONTAL_SPACE_AFTER_LAST_NODE = 82;
// Perpanjangan sambungan antarunit melewati margin slide agar selalu bertemu mulus di tepi unit pada layar lebar.
export const HORIZONTAL_BRIDGE_EXTENSION = 1200;
export const HORIZONTAL_NODE_Y_OFFSETS = [28, -72, 66, -62, 0] as const;
// Penanda babak ditempatkan diagonal di sisi luar tikungan jalan agar membentuk lanskap 2.5D yang lapang.
export const HORIZONTAL_UPPER_LANDMARK_OFFSET_X = 88;
export const HORIZONTAL_UPPER_LANDMARK_OFFSET_Y = 118;
export const HORIZONTAL_LOWER_LANDMARK_OFFSET_X = 92;
export const HORIZONTAL_LOWER_LANDMARK_OFFSET_Y = 42;
export const HORIZONTAL_LOWER_LANDMARK_MAX_Y = 338;
export const HORIZONTAL_CURVE_TENSION = 0.56;
// Jarak dari puncak Gapura ke ambang pintunya (lebar Gapura mendatar 128px, ambang di 87% tinggi gambar).
export const HORIZONTAL_GATE_OFFSET_Y = 78;
// Gapura berdiri di bagian jalan yang mulai landai menjelang Tes Unit, bukan di tengah tanjakan.
export const HORIZONTAL_GATE_ROAD_PROGRESS = 0.6;
// Skala & urutan kedalaman 2.5D berdasarkan sumbu Y (atas = jauh/lebih kecil, bawah = dekat/lebih besar).
export const DEPTH_SCALE_MIN = 0.88;
export const DEPTH_SCALE_MAX = 1.08;
export const DEPTH_MIN_Y = 56;
export const DEPTH_MAX_Y = 360;
const DEPTH_LAYER_BASE = 10;
const DEPTH_LAYER_SPAN = 14;
// Di layar sempit unit bertumpuk, jadi Nusa datang dari atas pijakan pertama.
export const VERTICAL_ENTRY_DISTANCE = NODE_GAP;

export function getHorizontalNodeYOffset(
  index: number,
  lessons: PathLesson[],
): number {
  if (index === ENTRY_STEP_INDEX || lessons[index]?.isUnitTest) return 0;
  return HORIZONTAL_NODE_Y_OFFSETS[index % HORIZONTAL_NODE_Y_OFFSETS.length];
}

export function buildHorizontalNodePoints(lessons: PathLesson[]): Point[] {
  let currentX = HORIZONTAL_FIRST_NODE_X;
  return lessons.map((lesson, index) => {
    if (index > 0) {
      currentX +=
        HORIZONTAL_NODE_GAP +
        (lesson.isUnitTest ? HORIZONTAL_UNIT_TEST_EXTRA_GAP : 0);
    }
    return {
      x: currentX,
      y: HORIZONTAL_BASELINE_Y + getHorizontalNodeYOffset(index, lessons),
    };
  });
}

export function getHorizontalPathWidth(points: Point[]): number {
  const lastX = points.at(-1)?.x ?? HORIZONTAL_FIRST_NODE_X;
  return lastX + HORIZONTAL_SPACE_AFTER_LAST_NODE;
}

// Kurva S berkelok lembut: tangen horizontal dibuat lebih panjang agar tikungan jalan terasa mengalir.
export function buildHorizontalSegmentPath(
  previous: Point,
  point: Point,
): string {
  const controlDeltaX = (point.x - previous.x) * HORIZONTAL_CURVE_TENSION;
  const control1X = previous.x + controlDeltaX;
  const control2X = point.x - controlDeltaX;
  return `M ${previous.x} ${previous.y} C ${control1X} ${previous.y} ${control2X} ${point.y} ${point.x} ${point.y}`;
}

/** Garis sambungan masuk dari tepi kiri slide pada garis dasar lalu melengkung mulus ke pijakan pertama unit. */
export function buildIncomingBridgePath(firstPoint: Point): string {
  const seamPoint: Point = { x: 0, y: HORIZONTAL_BASELINE_Y };
  const controlDeltaX = firstPoint.x * HORIZONTAL_CURVE_TENSION;
  return `M ${-HORIZONTAL_BRIDGE_EXTENSION} ${HORIZONTAL_BASELINE_Y} L ${seamPoint.x} ${seamPoint.y} C ${controlDeltaX} ${seamPoint.y} ${firstPoint.x - controlDeltaX} ${firstPoint.y} ${firstPoint.x} ${firstPoint.y}`;
}

/** Posisi penanda budaya di sisi luar tikungan jalan pada layar lebar (atas-belakang di puncak, bawah-depan di lembah). */
export function getHorizontalLandmarkPosition(
  index: number,
  points: Point[],
  lessons: PathLesson[],
): Point {
  const point = points[index];
  const yOffset = getHorizontalNodeYOffset(index, lessons);
  if (yOffset < 0) {
    const horizontalDirection = index % 4 === 1 ? 1 : -1;
    return {
      x: point.x + horizontalDirection * HORIZONTAL_UPPER_LANDMARK_OFFSET_X,
      y: Math.max(24, point.y - HORIZONTAL_UPPER_LANDMARK_OFFSET_Y),
    };
  }
  return {
    x: point.x + HORIZONTAL_LOWER_LANDMARK_OFFSET_X,
    y: Math.min(
      point.y + HORIZONTAL_LOWER_LANDMARK_OFFSET_Y,
      HORIZONTAL_LOWER_LANDMARK_MAX_Y,
    ),
  };
}

function getDepthRatio(y: number): number {
  return Math.min(
    Math.max((y - DEPTH_MIN_Y) / (DEPTH_MAX_Y - DEPTH_MIN_Y), 0),
    1,
  );
}

/** Skala perspektif 2.5D berdasarkan posisi Y: semakin ke atas semakin jauh (kecil), semakin ke bawah semakin dekat (besar). */
export function getDepthScale(y: number): number {
  const scale =
    DEPTH_SCALE_MIN + getDepthRatio(y) * (DEPTH_SCALE_MAX - DEPTH_SCALE_MIN);
  return Number(scale.toFixed(3));
}

/** Lapisan z-index sesuai kedalaman Y agar elemen yang lebih dekat berada di depan elemen latar belakang. */
export function getDepthLayer(y: number): number {
  return DEPTH_LAYER_BASE + Math.round(getDepthRatio(y) * DEPTH_LAYER_SPAN);
}

/** Titik di kurva S mendatar pada progres 0–1, memakai titik kendali yang sama dengan buildHorizontalSegmentPath. */
export function getHorizontalSegmentPoint(
  previous: Point,
  point: Point,
  progress: number,
): Point {
  const controlDeltaX = (point.x - previous.x) * HORIZONTAL_CURVE_TENSION;
  const remaining = 1 - progress;
  const startWeight = remaining ** 3;
  const control1Weight = 3 * remaining ** 2 * progress;
  const control2Weight = 3 * remaining * progress ** 2;
  const endWeight = progress ** 3;
  return {
    x:
      startWeight * previous.x +
      control1Weight * (previous.x + controlDeltaX) +
      control2Weight * (point.x - controlDeltaX) +
      endWeight * point.x,
    y:
      (startWeight + control1Weight) * previous.y +
      (control2Weight + endWeight) * point.y,
  };
}

/** Titik jalan tempat ambang pintu Gapura berdiri, supaya jalan tampak menembus gerbangnya. */
export function getHorizontalGateRoadPoint(
  points: Point[],
  unitTestIndex: number,
): Point {
  return getHorizontalSegmentPoint(
    points[unitTestIndex - 1],
    points[unitTestIndex],
    HORIZONTAL_GATE_ROAD_PROGRESS,
  );
}

/** Posisi kiri-atas kotak Gapura: tengahnya di jalan, ambang pintunya tepat di garis jalan. */
export function getHorizontalGatePosition(
  points: Point[],
  unitTestIndex: number,
): Point {
  const roadPoint = getHorizontalGateRoadPoint(points, unitTestIndex);
  return { x: roadPoint.x, y: roadPoint.y - HORIZONTAL_GATE_OFFSET_Y };
}

/** Titik berangkat Nusa saat menyeberang dari unit sebelumnya, relatif terhadap kotak jalur unit ini. */
export function getEntryPoint(): { vertical: Point; horizontal: Point } {
  return {
    vertical: { x: TRAIL_WIDTH / 2, y: FIRST_NODE_Y - VERTICAL_ENTRY_DISTANCE },
    horizontal: {
      x: -HORIZONTAL_SPACE_AFTER_LAST_NODE,
      y: HORIZONTAL_BASELINE_Y,
    },
  };
}

/** Titik berangkat Nusa saat mundur dari unit sesudahnya, relatif terhadap kotak jalur unit ini. */
export function getExitPoint(
  lastVerticalY: number,
  horizontalPathWidth: number,
): { vertical: Point; horizontal: Point } {
  return {
    vertical: {
      x: TRAIL_WIDTH / 2,
      y: lastVerticalY + VERTICAL_ENTRY_DISTANCE,
    },
    horizontal: {
      x: horizontalPathWidth + HORIZONTAL_SPACE_AFTER_LAST_NODE,
      y: HORIZONTAL_BASELINE_Y,
    },
  };
}

/** Indeks semu sisi masuk Nusa saat pengguna memilih pijakan di unit lain (kiri/atas bila maju, kanan/bawah bila mundur). */
export function getCrossUnitStartIndex(
  fromUnitIndex: number,
  toUnitIndex: number,
  lessonCount: number,
): number {
  return toUnitIndex < fromUnitIndex ? lessonCount : ENTRY_STEP_INDEX;
}

type RectLike = {
  left: number;
  top: number;
  width: number;
};

/** Ubah koordinat layar pijakan terakhir Nusa menjadi titik lokal di kotak jalur unit tujuan. */
export function measureOriginInTrack(
  originRect: RectLike,
  trackRect: RectLike,
): MeasuredOrigin | null {
  if (originRect.width <= 0 || trackRect.width <= 0) return null;

  const originCenterX = originRect.left + originRect.width / 2;
  const originCenterY = originRect.top + PEDESTAL_HEIGHT / 2;

  return {
    compact: {
      offsetX: originCenterX - (trackRect.left + trackRect.width / 2),
      y: originCenterY - trackRect.top,
    },
    wide: {
      x: originCenterX - trackRect.left,
      y: originCenterY - trackRect.top,
    },
  };
}

// Di jalur mendatar Nusa maju ke kanan; hanya mundur ke babak sebelumnya yang menghadap kiri.
export function getHorizontalHopFacing(
  fromIndex: number,
  toIndex: number,
): HopFacing {
  return toIndex < fromIndex ? "left" : "right";
}
