import { describe, expect, it } from "vitest";
import {
  closestPointPair,
  isFacingRight,
  JUMP_DURATION_MS,
  journeyDurationMs,
  jumpPoseIndex,
  legProgressesAt,
  legToPathData,
  locateInJourney,
  planJourney,
  pointOnLeg,
  samplePathPoints,
  walkDurationMs,
} from "@/lib/map/explorer-route";

const origin = { x: 0, y: 0 };
const destination = { x: 100, y: 0 };

describe("samplePathPoints", () => {
  it("reads absolute coordinates as points", () => {
    expect(samplePathPoints("M1 2L3 4 5 6Z", 10)).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: 4 },
      { x: 5, y: 6 },
    ]);
  });

  it("thins long paths to the requested size", () => {
    expect(samplePathPoints("M0 0L1 1 2 2 3 3", 2)).toHaveLength(2);
  });
});

describe("closestPointPair", () => {
  it("finds the nearest coast pair between two islands", () => {
    const pair = closestPointPair(
      [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
      ],
      [
        { x: 13, y: 0 },
        { x: 30, y: 0 },
      ],
    );
    expect(pair).toEqual([
      { x: 10, y: 0 },
      { x: 13, y: 0 },
    ]);
  });

  it("returns null without coast points", () => {
    expect(closestPointPair([], [{ x: 1, y: 1 }])).toBeNull();
  });
});

describe("planJourney", () => {
  it("only walks on the same island", () => {
    const legs = planJourney({
      from: origin,
      to: destination,
      fromCoast: [],
      toCoast: [],
      unitsPerScreenPx: 1,
    });
    expect(legs.map((leg) => leg.kind)).toEqual(["walk"]);
  });

  it("walks to the coast, jumps, then walks on another island", () => {
    const legs = planJourney({
      from: origin,
      to: destination,
      fromCoast: [{ x: 40, y: 0 }],
      toCoast: [{ x: 60, y: 0 }],
      unitsPerScreenPx: 1,
    });
    expect(legs.map((leg) => leg.kind)).toEqual(["walk", "jump", "walk"]);
    expect(legs[1].from).toEqual({ x: 40, y: 0 });
    expect(legs[1].to).toEqual({ x: 60, y: 0 });
  });

  it("skips a walk when already standing on the coast", () => {
    const legs = planJourney({
      from: origin,
      to: destination,
      fromCoast: [origin],
      toCoast: [destination],
      unitsPerScreenPx: 1,
    });
    expect(legs.map((leg) => leg.kind)).toEqual(["jump"]);
  });
});

describe("journey timing", () => {
  const legs = planJourney({
    from: origin,
    to: destination,
    fromCoast: [{ x: 40, y: 0 }],
    toCoast: [{ x: 60, y: 0 }],
    unitsPerScreenPx: 1,
  });

  it("adds up every leg", () => {
    expect(journeyDurationMs(legs)).toBe(
      legs[0].durationMs + JUMP_DURATION_MS + legs[2].durationMs,
    );
  });

  it("locates the jump after the first walk", () => {
    const position = locateInJourney(legs, legs[0].durationMs + 10);
    expect(position?.leg.kind).toBe("jump");
  });

  it("reports finished, current, and upcoming legs", () => {
    const progresses = legProgressesAt(legs, legs[0].durationMs + 475);
    expect(progresses[0]).toBe(1);
    expect(progresses[1]).toBeCloseTo(0.5);
    expect(progresses[2]).toBe(0);
  });

  it("ends after the last leg", () => {
    expect(locateInJourney(legs, journeyDurationMs(legs))).toBeNull();
  });

  it("keeps walk time within bounds", () => {
    expect(walkDurationMs(0)).toBe(500);
    expect(walkDurationMs(100_000)).toBe(3200);
  });
});

describe("jump leg", () => {
  const jump = {
    kind: "jump" as const,
    from: origin,
    to: destination,
    arcHeight: 20,
    durationMs: JUMP_DURATION_MS,
  };

  it("holds still while winding up and rises mid-air", () => {
    expect(pointOnLeg(jump, 0.1)).toEqual({ ground: origin, lift: 0 });
    expect(pointOnLeg(jump, 0.58).lift).toBeGreaterThan(15);
    expect(pointOnLeg(jump, 1)).toEqual({ ground: destination, lift: 0 });
  });

  it("steps through the six jump poses", () => {
    expect(jumpPoseIndex(0)).toBe(0);
    expect(jumpPoseIndex(0.5)).toBe(2);
    expect(jumpPoseIndex(0.99)).toBe(5);
  });

  it("draws walks straight and jumps as an arc", () => {
    expect(legToPathData({ ...jump, kind: "walk", arcHeight: 0 })).toBe(
      "M0 0 L100 0",
    );
    expect(legToPathData(jump)).toBe("M0 0 Q50 -40 100 0");
  });

  it("faces the direction of travel", () => {
    expect(isFacingRight(jump)).toBe(true);
    expect(isFacingRight({ ...jump, from: destination, to: origin })).toBe(
      false,
    );
  });
});
