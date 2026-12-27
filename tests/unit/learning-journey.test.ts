import { describe, expect, it } from "vitest";
import {
  clampUnitIndex,
  findNearestIndex,
  findNewlyUnlockedUnitId,
  getPreviousUnitId,
  getScrollProgress,
  getUnitProgress,
  resolveActiveUnitIndex,
  resolveNusaUnitId,
} from "@/lib/learning-journey";
import type { LessonStatus, PathUnit } from "@/lib/learning-path";

function createUnit(order: number, status: LessonStatus): PathUnit {
  return {
    id: `jv-unit-${order}`,
    languageCode: "jv",
    order,
    title: `Unit ${order}`,
    lessons: [],
    completedCount: 0,
    status,
  };
}

const units = [
  createUnit(1, "completed"),
  createUnit(2, "current"),
  createUnit(3, "locked"),
];

describe("resolveNusaUnitId", () => {
  it("menaruh Nusa di unit yang sedang berjalan secara bawaan", () => {
    expect(
      resolveNusaUnitId({ units, chosenUnitId: null, pendingUnitId: null }),
    ).toBe("jv-unit-2");
  });

  it("mengikuti unit yang dipilih pengguna selama unit itu tidak terkunci", () => {
    expect(
      resolveNusaUnitId({
        units,
        chosenUnitId: "jv-unit-1",
        pendingUnitId: null,
      }),
    ).toBe("jv-unit-1");
    expect(
      resolveNusaUnitId({
        units,
        chosenUnitId: "jv-unit-3",
        pendingUnitId: null,
      }),
    ).toBe("jv-unit-2");
  });

  it("menyeberangkan Nusa ke unit baru setelah Tes Unit sebelumnya lulus", () => {
    expect(
      resolveNusaUnitId({
        units,
        chosenUnitId: null,
        pendingUnitId: "jv-unit-1",
      }),
    ).toBe("jv-unit-2");
  });

  it("kembali ke unit lama saat pelajaran yang diulang bukan unit tepat sebelumnya", () => {
    const longPath = [
      createUnit(1, "completed"),
      createUnit(2, "completed"),
      createUnit(3, "current"),
    ];
    expect(
      resolveNusaUnitId({
        units: longPath,
        chosenUnitId: null,
        pendingUnitId: "jv-unit-1",
      }),
    ).toBe("jv-unit-1");
  });

  it("mengembalikan null bila Jalur Belajar kosong", () => {
    expect(
      resolveNusaUnitId({ units: [], chosenUnitId: null, pendingUnitId: null }),
    ).toBeNull();
  });
});

describe("findNewlyUnlockedUnitId", () => {
  const lesson = {
    id: "jv-unit-2-lesson-1",
    order: 1,
    title: "Dasar",
    description: "",
    xpReward: 10,
    isCompleted: false,
    isUnitTest: false,
    status: "current" as const,
  };
  const path = [
    units[0],
    { ...units[1], lessons: [lesson] },
    createUnit(3, "locked"),
  ];
  const passedUnitTest = {
    unitId: "jv-unit-1",
    lessonId: "jv-unit-1-test",
    isFirstCompletion: true,
  };

  it("menemukan unit yang terbuka setelah Tes Unit pertama kali lulus", () => {
    expect(findNewlyUnlockedUnitId(path, passedUnitTest)).toBe("jv-unit-2");
  });

  it("tidak membuka unit saat Tes Unit hanya diulang atau tidak ada pelajaran baru", () => {
    expect(
      findNewlyUnlockedUnitId(path, {
        ...passedUnitTest,
        isFirstCompletion: false,
      }),
    ).toBeNull();
    expect(findNewlyUnlockedUnitId(path, null)).toBeNull();
  });
});

describe("navigasi unit", () => {
  it("mencari unit sebelumnya", () => {
    expect(getPreviousUnitId(units, 0)).toBeNull();
    expect(getPreviousUnitId(units, 2)).toBe("jv-unit-2");
  });

  it("memilih pusat unit terdekat dengan tengah layar", () => {
    expect(findNearestIndex([100, 700, 1300], 760)).toBe(1);
    expect(findNearestIndex([100, 700, 1300], -40)).toBe(0);
    expect(findNearestIndex([100, 700, 1300], 5000)).toBe(2);
  });

  it("menjaga indeks unit tetap di dalam rentang", () => {
    expect(clampUnitIndex(-1, 3)).toBe(0);
    expect(clampUnitIndex(5, 3)).toBe(2);
    expect(clampUnitIndex(0, 0)).toBe(0);
  });

  it("menentukan unit aktif terpisah antara layar lebar dan tampilan per unit di layar sempit", () => {
    expect(
      resolveActiveUnitIndex({
        isWide: false,
        wideIndex: 0,
        compactSelection: null,
        initialIndex: 1,
        unitCount: 3,
      }),
    ).toBe(1);
    expect(
      resolveActiveUnitIndex({
        isWide: false,
        wideIndex: 0,
        compactSelection: 2,
        initialIndex: 1,
        unitCount: 3,
      }),
    ).toBe(2);
    expect(
      resolveActiveUnitIndex({
        isWide: true,
        wideIndex: 0,
        compactSelection: 2,
        initialIndex: 1,
        unitCount: 3,
      }),
    ).toBe(0);
    expect(
      resolveActiveUnitIndex({
        isWide: false,
        wideIndex: 0,
        compactSelection: 9,
        initialIndex: 1,
        unitCount: 3,
      }),
    ).toBe(2);
  });
});

describe("progres paralaks", () => {
  it("menghitung progres geser kanvas antara 0 dan 1", () => {
    expect(getScrollProgress(0, 1200)).toBe(0);
    expect(getScrollProgress(600, 1200)).toBe(0.5);
    expect(getScrollProgress(1500, 1200)).toBe(1);
    expect(getScrollProgress(30, 0)).toBe(0);
  });

  it("menghitung progres dari urutan unit saat unit bertumpuk", () => {
    expect(getUnitProgress(0, 3)).toBe(0);
    expect(getUnitProgress(1, 3)).toBe(0.5);
    expect(getUnitProgress(0, 1)).toBe(0);
  });
});
