import { describe, expect, it } from "vitest";
import {
  buildHorizontalNodePoints,
  buildHorizontalSegmentPath,
  buildIncomingBridgePath,
  buildNodePoints,
  DEPTH_MAX_Y,
  DEPTH_MIN_Y,
  DEPTH_SCALE_MAX,
  DEPTH_SCALE_MIN,
  easeInOutCubic,
  ENTRY_STEP_INDEX,
  getCrossUnitStartIndex,
  getDepthLayer,
  getDepthScale,
  getEntryPoint,
  getExitPoint,
  getHorizontalGatePosition,
  getHorizontalGateRoadPoint,
  getHorizontalSegmentPoint,
  getHorizontalHopFacing,
  getHorizontalLandmarkPosition,
  getHorizontalPathWidth,
  getNodeXOffset,
  HORIZONTAL_BASELINE_Y,
  HORIZONTAL_GATE_OFFSET_Y,
  HORIZONTAL_BRIDGE_EXTENSION,
  HORIZONTAL_FIRST_NODE_X,
  HORIZONTAL_NODE_GAP,
  HORIZONTAL_SPACE_AFTER_LAST_NODE,
  HORIZONTAL_TRACK_HEIGHT,
  HORIZONTAL_UNIT_TEST_EXTRA_GAP,
  interpolateScrollLeft,
  isArrivingFromPreviousUnit,
  isUnitUnlockAdvance,
  FIRST_NODE_Y,
  getHopDurationMs,
  getHopKind,
  getSegmentStatus,
  getUnitGatePosition,
  measureOriginInTrack,
  NODE_GAP,
  PEDESTAL_HEIGHT,
  parsePendingLessonCompletion,
  parseSavedUnitProgress,
  resolveAdvancePlan,
  resolveAdvanceScrollTarget,
  resolveGatePhase,
  resolveNusaIndex,
  resolveUnitCelebrationStage,
  shouldEnableOverlayTransition,
  shouldInitializeSavedProgress,
  UNIT_TEST_EXTRA_GAP,
} from "@/components/learn/path-geometry";
import type { LessonStatus, PathLesson, PathUnit } from "@/lib/learning-path";

function createLesson(
  index: number,
  status: LessonStatus,
  isUnitTest = false,
): PathLesson {
  return {
    id: `lesson-${index}`,
    order: index + 1,
    title: `Babak ${index + 1}`,
    description: "Deskripsi singkat",
    xpReward: 10,
    isUnitTest,
    isCompleted: status === "completed",
    status,
  };
}

function createUnit(statuses: LessonStatus[]): PathUnit {
  const lessons = statuses.map((status, index) =>
    createLesson(index, status, index === statuses.length - 1),
  );
  const completedCount = lessons.filter(
    (lesson) => lesson.status === "completed",
  ).length;
  return {
    id: "jv-unit-1",
    languageCode: "jv",
    order: 1,
    title: "Salam",
    lessons,
    completedCount,
    status: completedCount === lessons.length ? "completed" : "current",
  };
}

describe("path-geometry", () => {
  it("adds extra vertical space before the unit test for the gate", () => {
    const unit = createUnit([
      "completed",
      "completed",
      "completed",
      "completed",
      "current",
    ]);
    const points = buildNodePoints(unit.lessons);

    expect(points[0].y).toBe(FIRST_NODE_Y);
    expect(points[1].y - points[0].y).toBe(NODE_GAP);
    expect(points[4].y - points[3].y).toBe(NODE_GAP + UNIT_TEST_EXTRA_GAP);

    const gatePosition = getUnitGatePosition(points, unit.lessons, 4);
    expect(gatePosition.offsetX).toBe(24);
  });

  it("classifies trail segments as completed, active, or locked", () => {
    expect(
      getSegmentStatus(
        createLesson(0, "completed"),
        createLesson(1, "completed"),
      ),
    ).toBe("completed");
    expect(
      getSegmentStatus(
        createLesson(1, "completed"),
        createLesson(2, "current"),
      ),
    ).toBe("active");
    expect(
      getSegmentStatus(createLesson(2, "current"), createLesson(3, "locked")),
    ).toBe("locked");
  });

  it("validates saved unit progress with Zod and rejects malformed values", () => {
    expect(
      parseSavedUnitProgress('{"stepIndex":2,"completedCount":2}', 5),
    ).toEqual({
      stepIndex: 2,
      completedCount: 2,
    });
    expect(
      parseSavedUnitProgress('{"stepIndex":9,"completedCount":2}', 5),
    ).toBeNull();
    expect(
      parseSavedUnitProgress('{"stepIndex":-1,"completedCount":0}', 5),
    ).toBeNull();
    expect(parseSavedUnitProgress("not-json", 5)).toBeNull();
    expect(parseSavedUnitProgress(null, 5)).toBeNull();
  });

  it("holds Nusa on the completed step before hopping and respects manual selection", () => {
    const unit = createUnit([
      "completed",
      "completed",
      "current",
      "locked",
      "locked",
    ]);

    expect(
      resolveNusaIndex({
        manualStepIndex: null,
        advanceStage: null,
        shouldPlayAdvance: true,
        previousStepIndex: 1,
        savedProgress: { stepIndex: 1, completedCount: 1 },
        unit,
        defaultNusaIndex: 2,
        maxIndex: 4,
      }),
    ).toBe(1);

    expect(
      resolveNusaIndex({
        manualStepIndex: null,
        advanceStage: "hopped",
        shouldPlayAdvance: true,
        previousStepIndex: 1,
        savedProgress: { stepIndex: 1, completedCount: 1 },
        unit,
        defaultNusaIndex: 2,
        maxIndex: 4,
      }),
    ).toBe(2);

    expect(
      resolveNusaIndex({
        manualStepIndex: 0,
        advanceStage: "done",
        shouldPlayAdvance: false,
        previousStepIndex: 1,
        savedProgress: { stepIndex: 0, completedCount: 2 },
        unit,
        defaultNusaIndex: 2,
        maxIndex: 4,
      }),
    ).toBe(0);
  });

  it("transitions gate phase from closed to opening to open when unlocking the unit test", () => {
    expect(
      resolveGatePhase({
        isUnlockingUnitTest: true,
        stage: null,
        defaultGatePhase: "open",
      }),
    ).toBe("closed");

    expect(
      resolveGatePhase({
        isUnlockingUnitTest: true,
        stage: "opening-gate",
        defaultGatePhase: "open",
      }),
    ).toBe("opening");

    expect(
      resolveGatePhase({
        isUnlockingUnitTest: true,
        stage: "hopped",
        defaultGatePhase: "open",
      }),
    ).toBe("open");
  });

  it("focuses the new pedestal or gate only when advancing after lesson completion", () => {
    expect(resolveAdvanceScrollTarget(false, false)).toBeNull();
    expect(resolveAdvanceScrollTarget(false, true)).toBeNull();
    expect(resolveAdvanceScrollTarget(true, false)).toBe("pedestal");
    expect(resolveAdvanceScrollTarget(true, true)).toBe("gate");
  });

  it("parses pending lesson completion safely", () => {
    expect(
      parsePendingLessonCompletion(
        '{"unitId":"jv-unit-1","lessonId":"lesson-1","isFirstCompletion":true}',
      ),
    ).toEqual({
      unitId: "jv-unit-1",
      lessonId: "lesson-1",
      isFirstCompletion: true,
    });
    expect(
      parsePendingLessonCompletion(
        '{"unitId":"jv-unit-1","lessonId":"lesson-1"}',
      ),
    ).toEqual({
      unitId: "jv-unit-1",
      lessonId: "lesson-1",
      isFirstCompletion: false,
    });
    expect(
      parsePendingLessonCompletion('{"unitId":"","lessonId":"lesson-1"}'),
    ).toBeNull();
    expect(parsePendingLessonCompletion("bad-json")).toBeNull();
    expect(parsePendingLessonCompletion(null)).toBeNull();
  });

  it("advances only on first completion and stays in place when repeating lessons", () => {
    const unitMidProgress = createUnit([
      "completed",
      "completed",
      "current",
      "locked",
      "locked",
    ]);

    // Progres baru babak biasa: lompat dari babak 2 (index 1) ke babak 3 (index 2).
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitMidProgress,
        pendingCompletion: {
          unitId: "jv-unit-1",
          lessonId: "lesson-1",
          isFirstCompletion: true,
        },
        savedProgress: { stepIndex: 1, completedCount: 1 },
        defaultNusaIndex: 2,
        unitTestIndex: 4,
      }),
    ).toEqual({
      fromIndex: 1,
      toIndex: 2,
      isUnlockingUnitTest: false,
    });

    // Mengulang babak 1 saat babak 3 aktif: tetap di index 0 dengan lompatan di tempat.
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitMidProgress,
        pendingCompletion: {
          unitId: "jv-unit-1",
          lessonId: "lesson-0",
          isFirstCompletion: false,
        },
        savedProgress: { stepIndex: 0, completedCount: 2 },
        defaultNusaIndex: 2,
        unitTestIndex: 4,
      }),
    ).toEqual({
      fromIndex: 0,
      toIndex: 0,
      isUnlockingUnitTest: false,
    });

    // Membuka Tes Unit untuk pertama kali: isUnlockingUnitTest = true.
    const unitUnlockingTest = createUnit([
      "completed",
      "completed",
      "completed",
      "completed",
      "current",
    ]);
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitUnlockingTest,
        pendingCompletion: {
          unitId: "jv-unit-1",
          lessonId: "lesson-3",
          isFirstCompletion: true,
        },
        savedProgress: { stepIndex: 3, completedCount: 3 },
        defaultNusaIndex: 4,
        unitTestIndex: 4,
      }),
    ).toEqual({
      fromIndex: 3,
      toIndex: 4,
      isUnlockingUnitTest: true,
    });

    // Mengulang babak lama saat Tes Unit berstatus current: tetap di index 0 dan tidak memutar animasi gapura terkunci.
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitUnlockingTest,
        pendingCompletion: {
          unitId: "jv-unit-1",
          lessonId: "lesson-0",
          isFirstCompletion: false,
        },
        savedProgress: { stepIndex: 0, completedCount: 4 },
        defaultNusaIndex: 4,
        unitTestIndex: 4,
      }),
    ).toEqual({
      fromIndex: 0,
      toIndex: 0,
      isUnlockingUnitTest: false,
    });

    // Lulus Tes Unit pertama kali di unit terakhir (seluruh unit selesai): tidak memutar animasi pembukaan gapura lagi.
    const unitAllDone = createUnit([
      "completed",
      "completed",
      "completed",
      "completed",
      "completed",
    ]);
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitAllDone,
        pendingCompletion: {
          unitId: "jv-unit-1",
          lessonId: "lesson-4",
          isFirstCompletion: true,
        },
        savedProgress: { stepIndex: 4, completedCount: 4 },
        defaultNusaIndex: 4,
        unitTestIndex: 4,
      }),
    ).toEqual({
      fromIndex: 4,
      toIndex: 4,
      isUnlockingUnitTest: false,
    });

    // Mengulang babak terakhir ketika seluruh unit sudah selesai: lompat di tempat.
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitAllDone,
        pendingCompletion: {
          unitId: "jv-unit-1",
          lessonId: "lesson-4",
          isFirstCompletion: false,
        },
        savedProgress: { stepIndex: 4, completedCount: 5 },
        defaultNusaIndex: 4,
        unitTestIndex: 4,
      }),
    ).toEqual({
      fromIndex: 4,
      toIndex: 4,
      isUnlockingUnitTest: false,
    });

    // Sinyal dari unit lain tanpa pertambahan progres: tidak dijalankan.
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitMidProgress,
        pendingCompletion: {
          unitId: "jv-unit-2",
          lessonId: "lesson-0",
          isFirstCompletion: false,
        },
        savedProgress: { stepIndex: 2, completedCount: 2 },
        defaultNusaIndex: 2,
        unitTestIndex: 4,
      }),
    ).toBeNull();

    // Fallback ke savedProgress saat pendingCompletion null namun progres bertambah.
    expect(
      resolveAdvancePlan({
        previousUnitId: null,
        unit: unitMidProgress,
        pendingCompletion: null,
        savedProgress: { stepIndex: 1, completedCount: 1 },
        defaultNusaIndex: 2,
        unitTestIndex: 4,
      }),
    ).toEqual({
      fromIndex: 1,
      toIndex: 2,
      isUnlockingUnitTest: false,
    });
  });

  it("uses an in-place hop when staying on the same pedestal and travel jump when moving", () => {
    expect(getHopKind(0, 0)).toBe("in-place");
    expect(getHopKind(4, 4)).toBe("in-place");
    expect(getHopKind(0, 1)).toBe("travel");
    expect(getHopKind(3, 1)).toBe("travel");
  });

  it("slows down hops that cross into another unit", () => {
    expect(getHopDurationMs("cross-unit")).toBeGreaterThan(
      getHopDurationMs("travel"),
    );
    expect(
      shouldEnableOverlayTransition({
        isPlacingAtOrigin: false,
        hopCount: 1,
        hopKind: "cross-unit",
      }),
    ).toBe(true);
  });

  it("preserves existing saved step on refresh and only initializes missing or stale progress", () => {
    expect(shouldInitializeSavedProgress(null, 2)).toBe(true);
    expect(
      shouldInitializeSavedProgress({ stepIndex: 0, completedCount: 2 }, 2),
    ).toBe(false);
    expect(
      shouldInitializeSavedProgress({ stepIndex: 1, completedCount: 1 }, 2),
    ).toBe(false);
    expect(
      shouldInitializeSavedProgress({ stepIndex: 3, completedCount: 3 }, 2),
    ).toBe(true);
  });

  it("enables overlay transform transition only during travel hops", () => {
    expect(
      shouldEnableOverlayTransition({
        isPlacingAtOrigin: false,
        hopCount: 0,
        hopKind: "travel",
      }),
    ).toBe(false);
    expect(
      shouldEnableOverlayTransition({
        isPlacingAtOrigin: true,
        hopCount: 1,
        hopKind: "travel",
      }),
    ).toBe(false);
    expect(
      shouldEnableOverlayTransition({
        isPlacingAtOrigin: false,
        hopCount: 1,
        hopKind: "in-place",
      }),
    ).toBe(false);
    expect(
      shouldEnableOverlayTransition({
        isPlacingAtOrigin: false,
        hopCount: 1,
        hopKind: "travel",
      }),
    ).toBe(true);
  });
});

describe("jalur mendatar (layar lebar)", () => {
  const unit = createUnit([
    "completed",
    "completed",
    "current",
    "locked",
    "locked",
  ]);
  const points = buildHorizontalNodePoints(unit.lessons);

  it("menyusun pijakan dari kiri ke kanan dengan ruang ekstra untuk Gapura", () => {
    expect(points[0].x).toBe(HORIZONTAL_FIRST_NODE_X);
    expect(points[1].x - points[0].x).toBe(HORIZONTAL_NODE_GAP);
    expect(points[4].x - points[3].x).toBe(
      HORIZONTAL_NODE_GAP + HORIZONTAL_UNIT_TEST_EXTRA_GAP,
    );
  });

  it("membuat gelombang halus dan menaruh Tes Unit di garis tengah", () => {
    const rows = new Set(points.slice(0, 4).map((point) => point.y));
    expect(rows.size).toBeGreaterThan(1);
    expect(points[4].y).toBe(HORIZONTAL_BASELINE_Y);
  });

  it("menghitung lebar jalur sampai ruang setelah pijakan terakhir", () => {
    expect(getHorizontalPathWidth(points)).toBe(
      points[4].x + HORIZONTAL_SPACE_AFTER_LAST_NODE,
    );
  });

  it("menaruh ambang pintu Gapura tepat di jalan antara babak terakhir dan Tes Unit", () => {
    const roadPoint = getHorizontalGateRoadPoint(points, 4);
    const gate = getHorizontalGatePosition(points, 4);
    expect(roadPoint.x).toBeGreaterThan(points[3].x);
    expect(roadPoint.x).toBeLessThan(points[4].x);
    expect(gate).toEqual({
      x: roadPoint.x,
      y: roadPoint.y - HORIZONTAL_GATE_OFFSET_Y,
    });
  });

  it("menghitung titik kurva jalan yang sama dengan ujung-ujung kurvanya", () => {
    expect(getHorizontalSegmentPoint(points[0], points[1], 0)).toEqual(
      points[0],
    );
    expect(getHorizontalSegmentPoint(points[0], points[1], 1)).toEqual(
      points[1],
    );
    const middle = getHorizontalSegmentPoint(points[0], points[1], 0.5);
    expect(middle.x).toBeCloseTo((points[0].x + points[1].x) / 2);
    expect(middle.y).toBeCloseTo((points[0].y + points[1].y) / 2);
  });

  it("menggambar kurva S yang berawal dan berakhir di kedua pijakan", () => {
    expect(buildHorizontalSegmentPath(points[0], points[1])).toMatch(
      new RegExp(
        `^M ${points[0].x} ${points[0].y} C .* ${points[1].x} ${points[1].y}$`,
      ),
    );
  });

  it("menaruh pijakan semu tepat di Tes Unit unit sebelumnya", () => {
    const entry = getEntryPoint();
    expect(entry.horizontal).toEqual({
      x: -HORIZONTAL_SPACE_AFTER_LAST_NODE,
      y: HORIZONTAL_BASELINE_Y,
    });
    expect(entry.vertical.y).toBeLessThan(points[0].y);
    expect(getNodeXOffset(ENTRY_STEP_INDEX, unit.lessons)).toBe(0);
  });

  it("menghadapkan Nusa ke kanan saat maju dan ke kiri saat mundur", () => {
    expect(getHorizontalHopFacing(ENTRY_STEP_INDEX, 0)).toBe("right");
    expect(getHorizontalHopFacing(1, 3)).toBe("right");
    expect(getHorizontalHopFacing(3, 1)).toBe("left");
  });

  it("menghitung skala dan lapisan kedalaman 2.5D dari jauh (atas) ke dekat (bawah)", () => {
    expect(getDepthScale(DEPTH_MIN_Y)).toBe(DEPTH_SCALE_MIN);
    expect(getDepthScale(DEPTH_MAX_Y)).toBe(DEPTH_SCALE_MAX);
    expect(getDepthScale(points[1].y)).toBeLessThan(getDepthScale(points[2].y));
    expect(getDepthLayer(points[1].y)).toBeLessThan(getDepthLayer(points[2].y));
  });

  it("menempatkan penanda budaya di sisi luar tikungan tanpa keluar dari tinggi jalur", () => {
    const upperLandmark = getHorizontalLandmarkPosition(
      1,
      points,
      unit.lessons,
    );
    const lowerLandmark = getHorizontalLandmarkPosition(
      2,
      points,
      unit.lessons,
    );

    expect(upperLandmark.y).toBeLessThan(points[1].y);
    expect(lowerLandmark.y).toBeGreaterThan(points[2].y);
    expect(lowerLandmark.y).toBeLessThan(HORIZONTAL_TRACK_HEIGHT);
  });

  it("menyambung jalur masuk dari tepi garis dasar ke pijakan pertama unit", () => {
    expect(buildIncomingBridgePath(points[0])).toMatch(
      new RegExp(
        `^M ${-HORIZONTAL_BRIDGE_EXTENSION} ${HORIZONTAL_BASELINE_Y} L 0 ${HORIZONTAL_BASELINE_Y} C .* ${points[0].x} ${points[0].y}$`,
      ),
    );
  });
});

describe("menyeberang antarunit", () => {
  const nextUnit = createUnit(["current", "locked", "locked"]);
  const pendingFromPrevious = {
    unitId: "jv-unit-0",
    lessonId: "lesson-4",
    isFirstCompletion: true,
  };

  it("mengenali kedatangan Nusa dari Tes Unit sebelumnya", () => {
    expect(
      isArrivingFromPreviousUnit({
        unit: nextUnit,
        previousUnitId: "jv-unit-0",
        pendingCompletion: pendingFromPrevious,
      }),
    ).toBe(true);
    expect(
      isArrivingFromPreviousUnit({
        unit: nextUnit,
        previousUnitId: "jv-unit-0",
        pendingCompletion: { ...pendingFromPrevious, isFirstCompletion: false },
      }),
    ).toBe(false);
    expect(
      isArrivingFromPreviousUnit({
        unit: nextUnit,
        previousUnitId: null,
        pendingCompletion: pendingFromPrevious,
      }),
    ).toBe(false);
  });

  it("merencanakan lompatan dari pijakan semu ke pijakan pertama", () => {
    expect(
      resolveAdvancePlan({
        unit: nextUnit,
        previousUnitId: "jv-unit-0",
        pendingCompletion: pendingFromPrevious,
        savedProgress: null,
        defaultNusaIndex: 0,
        unitTestIndex: 2,
      }),
    ).toEqual({
      fromIndex: ENTRY_STEP_INDEX,
      toIndex: 0,
      isUnlockingUnitTest: false,
    });
  });

  it("menentukan sisi masuk dan titik keluar saat memilih pijakan di unit lain", () => {
    const lessonCount = nextUnit.lessons.length;
    expect(getCrossUnitStartIndex(0, 1, lessonCount)).toBe(ENTRY_STEP_INDEX);
    expect(getCrossUnitStartIndex(2, 1, lessonCount)).toBe(lessonCount);
    expect(getHorizontalHopFacing(lessonCount, 1)).toBe("left");
    expect(getNodeXOffset(lessonCount, nextUnit.lessons)).toBe(0);

    const exit = getExitPoint(400, 876);
    expect(exit.horizontal).toEqual({
      x: 876 + HORIZONTAL_SPACE_AFTER_LAST_NODE,
      y: HORIZONTAL_BASELINE_Y,
    });
    expect(exit.vertical.y).toBeGreaterThan(400);
  });

  it("mengukur posisi pijakan terakhir Nusa dalam koordinat jalur unit tujuan", () => {
    const origin = measureOriginInTrack(
      { left: 100, top: 250, width: 144 },
      { left: 600, top: 200, width: 876 },
    );
    expect(origin?.wide).toEqual({
      x: 172 - 600,
      y: 250 + PEDESTAL_HEIGHT / 2 - 200,
    });
    expect(origin?.compact).toEqual({
      offsetX: 172 - (600 + 876 / 2),
      y: 250 + PEDESTAL_HEIGHT / 2 - 200,
    });
    expect(
      measureOriginInTrack(
        { left: 0, top: 0, width: 0 },
        { left: 600, top: 200, width: 876 },
      ),
    ).toBeNull();
  });

  it("mengenali lompatan pembukaan unit baru dan tahap efek selebrasinya", () => {
    expect(
      isUnitUnlockAdvance({
        fromIndex: ENTRY_STEP_INDEX,
        toIndex: 0,
        isUnlockingUnitTest: false,
      }),
    ).toBe(true);
    expect(
      isUnitUnlockAdvance({
        fromIndex: 1,
        toIndex: 2,
        isUnlockingUnitTest: false,
      }),
    ).toBe(false);
    expect(isUnitUnlockAdvance(null)).toBe(false);

    expect(
      resolveUnitCelebrationStage({
        isUnitUnlock: true,
        advanceStage: "holding",
        isCelebratingLanding: false,
      }),
    ).toBe("idle");
    expect(
      resolveUnitCelebrationStage({
        isUnitUnlock: true,
        advanceStage: "hopped",
        isCelebratingLanding: false,
      }),
    ).toBe("leaping");
    expect(
      resolveUnitCelebrationStage({
        isUnitUnlock: false,
        advanceStage: null,
        isCelebratingLanding: true,
      }),
    ).toBe("landed");
  });

  it("menginterpolasi geser kamera antarunit secara halus dengan kurva kubik", () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(interpolateScrollLeft(0, 1000, 0)).toBe(0);
    expect(interpolateScrollLeft(0, 1000, 0.5)).toBe(500);
    expect(interpolateScrollLeft(0, 1000, 1)).toBe(1000);
  });
});
