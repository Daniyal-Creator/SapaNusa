import { describe, expect, it } from "vitest";
import {
  resolveUnitCoverPhase,
  UNIT_UNCOVER_DURATION_MS,
  UNIT_UNLOCK_PAN_DURATION_MS,
} from "@/components/learn/path-geometry";
import {
  buildCoverClouds,
  COVER_CLOUD_COUNT,
  getCloudRetreat,
} from "@/components/learn/unit-cover-geometry";
import { WIDE_UNLOCK_SCHEDULE } from "@/lib/unit-unlock-timeline";

describe("resolveUnitCoverPhase", () => {
  it("menutup unit terkunci dan membiarkan unit lain terbuka", () => {
    expect(
      resolveUnitCoverPhase({
        unitStatus: "locked",
        isUnitUnlock: false,
        stage: null,
      }),
    ).toBe("locked");
    expect(
      resolveUnitCoverPhase({
        unitStatus: "current",
        isUnitUnlock: false,
        stage: null,
      }),
    ).toBe("hidden");
  });

  it.each([
    [null, "locked"],
    ["holding", "locked"],
    ["uncovering-unit", "unlocking"],
    ["unit-uncovered", "hidden"],
    ["hopped", "hidden"],
  ] as const)("pada tahap %s penutup unit baru menjadi %s", (stage, phase) => {
    expect(
      resolveUnitCoverPhase({
        unitStatus: "current",
        isUnitUnlock: true,
        stage,
      }),
    ).toBe(phase);
  });
});

describe("jadwal pembukaan unit di jalur mendatar", () => {
  it("menengok unit baru, membukanya, kembali ke Nusa, lalu mengikuti lompatannya", () => {
    const { visitUnitAt, uncoverAt, returnToNusaAt, hopAt, followNusaAt } =
      WIDE_UNLOCK_SCHEDULE;
    const order = [visitUnitAt, uncoverAt, returnToNusaAt, hopAt, followNusaAt];
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(WIDE_UNLOCK_SCHEDULE.finishAt).toBeGreaterThan(followNusaAt);
  });

  it("menghentikan geseran layar sebelum lompatan dinyatakan selesai", () => {
    const { followNusaAt, finishAt } = WIDE_UNLOCK_SCHEDULE;
    expect(followNusaAt + UNIT_UNLOCK_PAN_DURATION_MS).toBeLessThanOrEqual(
      finishAt,
    );
  });

  it("menunggu semua awan pergi sebelum kembali ke Nusa", () => {
    const { uncoverAt, returnToNusaAt } = WIDE_UNLOCK_SCHEDULE;
    expect(returnToNusaAt - uncoverAt).toBeGreaterThanOrEqual(
      UNIT_UNCOVER_DURATION_MS,
    );
  });
});

describe("awan penutup unit", () => {
  it("menyusun awan dengan id unik", () => {
    const ids = buildCoverClouds().map((cloud) => cloud.id);
    expect(new Set(ids).size).toBe(COVER_CLOUD_COUNT);
  });

  it("menyingkirkan awan ke sisi terdekat", () => {
    expect(getCloudRetreat({ left: 20, top: 50, width: 30 })).toMatch(/^-/);
    expect(getCloudRetreat({ left: 80, top: 50, width: 30 })).not.toMatch(/^-/);
  });
});
