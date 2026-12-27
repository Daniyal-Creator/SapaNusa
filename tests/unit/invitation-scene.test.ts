import { describe, expect, it } from "vitest";
import { poseArm } from "@/lib/invitation-scene/arm-pose";
import {
  getHandoffPlacement,
  getSceneFrame,
} from "@/lib/invitation-scene/choreography";
import { getFlightStart, placeOnScreen } from "@/lib/invitation-scene/flight";
import { readTrack } from "@/lib/invitation-scene/keyframe-track";
import {
  advanceScene,
  INITIAL_SCENE_STATE,
  type SceneEvent,
  type ScenePhase,
} from "@/lib/invitation-scene/scene-phase";

const READY: SceneEvent = { type: "art-ready" };
const ENDED: SceneEvent = { type: "phase-ended" };
const SKIPPED: SceneEvent = { type: "skipped" };
const FOUND: SceneEvent = { type: "verdict-received", isValid: true };
const MISSING: SceneEvent = { type: "verdict-received", isValid: false };

const play = (...events: SceneEvent[]) =>
  events.reduce(advanceScene, INITIAL_SCENE_STATE);

describe("advanceScene", () => {
  it("keeps Nusa peeking until the invitation is checked", () => {
    expect(play(READY, ENDED).phase).toBe("peeking");
    expect(play(READY, ENDED, FOUND).phase).toBe("reading");
    expect(play(READY, ENDED, MISSING).phase).toBe("searching");
  });

  it("finishes the opening before following an early verdict", () => {
    expect(play(FOUND, READY).phase).toBe("opening");
    expect(play(FOUND, READY, ENDED).phase).toBe("reading");
  });

  it("ends with the letter or the empty envelope", () => {
    expect(play(FOUND, READY, ENDED, ENDED).phase).toBe("letter");
    expect(play(MISSING, READY, ENDED, ENDED).phase).toBe("empty");
  });

  it("settles after the last phase so the scene does not replay", () => {
    expect(play(FOUND, READY, ENDED, ENDED, ENDED)).toMatchObject({
      phase: "letter",
      isSettled: true,
    });
  });

  it("skips to the result, waiting for the check when needed", () => {
    expect(play(READY, FOUND, SKIPPED).phase).toBe("letter");
    expect(play(READY, SKIPPED).phase).toBe("peeking");
    expect(play(READY, SKIPPED, MISSING).phase).toBe("empty");
  });
});

describe("readTrack", () => {
  const track = [
    [100, 10],
    [200, 0],
  ] as const;

  it("moves from the start value through every key", () => {
    expect(readTrack(track, 4, 0)).toBe(4);
    expect(readTrack(track, 4, 50)).toBe(7);
    expect(readTrack(track, 4, 100)).toBe(10);
    expect(readTrack(track, 4, Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("flows through a middle key without stopping", () => {
    const rising = [
      [100, 10],
      [200, 20],
    ] as const;
    const before = readTrack(rising, 0, 99);
    const after = readTrack(rising, 0, 101);
    expect(after - before).toBeCloseTo(0.2, 1);
  });

  it("passes the value a little when asked to overshoot", () => {
    const track = [[100, 10, "overshoot"]] as const;
    expect(readTrack(track, 0, 66)).toBeGreaterThan(10);
    expect(readTrack(track, 0, 100)).toBe(10);
  });
});

describe("poseArm", () => {
  const shoulder = { x: 0, y: 0 };

  it("bends the elbow to the chosen side", () => {
    const hand = { x: 0, y: 150 };
    expect(poseArm(shoulder, hand, 1).elbow.x).toBeLessThan(0);
    expect(poseArm(shoulder, hand, -1).elbow.x).toBeGreaterThan(0);
    expect(poseArm(shoulder, hand, 0).elbow.x).toBeCloseTo(0);
  });

  it("stretches instead of letting go of a far target", () => {
    const hand = { x: 300, y: 0 };
    const pose = poseArm(shoulder, hand, 1);
    expect(pose.hand).toEqual(hand);
    expect(pose.elbow.x).toBeCloseTo(150);
    expect(Math.abs(pose.elbow.y)).toBeLessThan(15);
  });
});

describe("getSceneFrame", () => {
  // Selisih pembulatan pecahan tidak terlihat di layar.
  const roundNumbers = (value: unknown) =>
    JSON.stringify(value, (_, nested) =>
      typeof nested === "number"
        ? Math.round(nested * 1000) / 1000 + 0
        : nested,
    );

  const TRANSITIONS: [ScenePhase, ScenePhase][] = [
    ["preparing", "opening"],
    ["opening", "peeking"],
    ["peeking", "reading"],
    ["peeking", "searching"],
    ["searching", "empty"],
  ];

  it.each(TRANSITIONS)("continues from %s into %s", (from, to) => {
    const end = getSceneFrame({
      phase: from,
      elapsedMs: Number.POSITIVE_INFINITY,
      clockMs: 0,
    });
    const start = getSceneFrame({ phase: to, elapsedMs: 0, clockMs: 0 });
    expect(roundNumbers(start.envelope)).toEqual(roundNumbers(end.envelope));
    expect(roundNumbers(start.puppet.joints)).toEqual(
      roundNumbers(end.puppet.joints),
    );
    expect(roundNumbers(start.arms)).toEqual(roundNumbers(end.arms));
  });

  it("hands the pulled letter over above the envelope", () => {
    const { envelope, letter } = getHandoffPlacement();
    expect(letter.top).toBeLessThan(envelope.top);
    expect(letter.width).toBeLessThan(envelope.width);
  });
});

describe("flight", () => {
  it("starts an element exactly where the canvas drew it", () => {
    const stage = { left: 100, top: 50, width: 400, height: 500 };
    const origin = placeOnScreen(stage, {
      left: 0.25,
      top: 0.5,
      width: 0.5,
      height: 0.2,
    });
    expect(origin).toEqual({ left: 200, top: 300, width: 200, height: 100 });
    expect(
      getFlightStart(origin, { left: 0, top: 0, width: 400, height: 400 }),
    ).toEqual({ shiftX: 100, shiftY: 150, scaleX: 0.5, scaleY: 0.25 });
  });
});
