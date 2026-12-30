import { describe, expect, it } from "vitest";
import {
  getPodiumPuppetFrame,
  getPodiumRig,
  getPodiumRowDelayMs,
  getTrophyPlacement,
  PODIUM_BURST_DURATION_MS,
  PODIUM_ENTRANCE_DELAY_MS,
  PODIUM_LIST_BASE_DELAY_MS,
  PODIUM_ROW_STAGGER_MS,
  SETTLED_PODIUM_TIMING,
  toPodiumOutfit,
  TROPHY_HOLD_SIDE,
} from "@/lib/leaderboard-podium";
import { buildJointMatrices, IDENTITY } from "@/lib/nusa-skeleton";

describe("podium leaderboard helpers", () => {
  it("memetakan busana profil jv/su ke rig bersendi jawa/sunda", () => {
    expect(toPodiumOutfit("jv")).toBe("jawa");
    expect(toPodiumOutfit("su")).toBe("sunda");
    expect(getPodiumRig("jawa").folder).toBe("/nusa/jawa-rig");
    expect(getPodiumRig("sunda").folder).toBe("/nusa/sunda-rig");
  });

  it("mengurutkan animasi masuk podium dari peringkat 3 ke 2 lalu Juara 1", () => {
    expect(PODIUM_ENTRANCE_DELAY_MS[3]).toBeLessThan(
      PODIUM_ENTRANCE_DELAY_MS[2],
    );
    expect(PODIUM_ENTRANCE_DELAY_MS[2]).toBeLessThan(
      PODIUM_ENTRANCE_DELAY_MS[1],
    );
    expect(getPodiumRowDelayMs(0)).toBe(PODIUM_LIST_BASE_DELAY_MS);
    expect(getPodiumRowDelayMs(3)).toBe(
      PODIUM_LIST_BASE_DELAY_MS + 3 * PODIUM_ROW_STAGGER_MS,
    );
  });

  it("memberi karakter ekspresi berbeda untuk tiap peringkat pada pose tenang", () => {
    const first = getPodiumPuppetFrame(1, SETTLED_PODIUM_TIMING);
    const second = getPodiumPuppetFrame(2, SETTLED_PODIUM_TIMING);
    const third = getPodiumPuppetFrame(3, SETTLED_PODIUM_TIMING);

    expect(TROPHY_HOLD_SIDE[1]).toBe("left");
    expect(TROPHY_HOLD_SIDE[2]).toBe("right");
    expect(TROPHY_HOLD_SIDE[3]).toBe("left");

    // Ketiga juara bermata terbuka cerah saat diam (Juara 3 tidak lagi terpejam terus).
    expect(first.eyes).toEqual({ left: 1, right: 1 });
    expect(second.eyes).toEqual({ left: 1, right: 1 });
    expect(third.eyes).toEqual({ left: 1, right: 1 });
    expect(first.joints["upper-arm-left"].rotation).toBeGreaterThan(
      third.joints["upper-arm-left"].rotation,
    );
  });

  it("Juara 3 membuka mata saat animasi diam berjalan, bukan terpejam terus", () => {
    const opennessSamples = Array.from(
      { length: 40 },
      (_, index) =>
        getPodiumPuppetFrame(3, {
          clockMs: index * 250,
          sinceBurstMs: Number.POSITIVE_INFINITY,
        }).eyes.left,
    );
    expect(
      opennessSamples.filter((openness) => openness > 0.9).length,
    ).toBeGreaterThan(30);
  });

  it("memicu lompatan bersorak dan mata bahagia saat interaksi klik/mendarat", () => {
    const settled = getPodiumPuppetFrame(1, SETTLED_PODIUM_TIMING);
    const bursting = getPodiumPuppetFrame(1, {
      clockMs: 500,
      sinceBurstMs: PODIUM_BURST_DURATION_MS * 0.25,
    });

    expect(bursting.joints.body.offsetY).toBeLessThan(
      settled.joints.body.offsetY,
    );
    expect(bursting.eyes).toEqual({ left: 0, right: 0 });
  });

  it("melirik ke arah piala saat diam dan bergantian gaya ekspresi berkala", () => {
    const lookingAtTrophy = getPodiumPuppetFrame(2, {
      clockMs: 2400 - 2 * 2300 + 7200,
      sinceBurstMs: Number.POSITIVE_INFINITY,
    });
    // Juara 2 memegang piala di tangan kanan, jadi matanya melirik ke kanan.
    expect(lookingAtTrophy.gaze.x).toBeGreaterThan(0);

    const firstStyle = getPodiumPuppetFrame(3, {
      clockMs: 600,
      sinceBurstMs: Number.POSITIVE_INFINITY,
    });
    const secondStyle = getPodiumPuppetFrame(3, {
      clockMs: 6100 + 600,
      sinceBurstMs: Number.POSITIVE_INFINITY,
    });
    expect(secondStyle.joints.body.rotation).not.toBeCloseTo(
      firstStyle.joints.body.rotation,
    );
  });

  it("menempelkan piala pada telapak tangan kiri atau kanan sesuai peringkat di koordinat rig", () => {
    const rig = getPodiumRig("jawa");
    const firstFrame = getPodiumPuppetFrame(1, SETTLED_PODIUM_TIMING);
    const secondFrame = getPodiumPuppetFrame(2, SETTLED_PODIUM_TIMING);
    const firstJoints = buildJointMatrices(rig.pivots, firstFrame.joints);
    const secondJoints = buildJointMatrices(rig.pivots, secondFrame.joints);

    const firstTrophy = getTrophyPlacement(
      1,
      "jawa",
      IDENTITY,
      firstJoints,
      SETTLED_PODIUM_TIMING,
    );
    const secondTrophy = getTrophyPlacement(
      2,
      "jawa",
      IDENTITY,
      secondJoints,
      SETTLED_PODIUM_TIMING,
    );

    // Piala Juara 1 di sisi kiri (< pusat kepala), piala Juara 2 di sisi kanan (> pusat kepala).
    expect(firstTrophy.x).toBeLessThan(rig.pivots.head.x);
    expect(secondTrophy.x).toBeGreaterThan(rig.pivots.head.x);
    expect(firstTrophy.scale).toBeGreaterThan(secondTrophy.scale);
  });
});
