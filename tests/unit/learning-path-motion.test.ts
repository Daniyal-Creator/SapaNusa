import { describe, expect, it } from "vitest";
import {
  buildNodePoints,
  FIRST_NODE_Y,
  getCenteredScrollTop,
  getSegmentStatus,
  getUnitGatePosition,
  NODE_GAP,
  parsePendingLessonCompletion,
  parseSavedUnitProgress,
  resolveAdvancePlan,
  resolveAdvanceScrollTarget,
  resolveGatePhase,
  resolveNusaIndex,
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

  it("computes scroll top that places the selected pedestal at the viewport center", () => {
    expect(
      getCenteredScrollTop({
        scrollY: 200,
        elementTop: 500,
        elementHeight: 88,
        viewportHeight: 800,
      }),
    ).toBe(344);

    // Clamps to 0 when the pedestal is already near the top of the document.
    expect(
      getCenteredScrollTop({
        scrollY: 0,
        elementTop: 120,
        elementHeight: 88,
        viewportHeight: 800,
      }),
    ).toBe(0);
  });
});
