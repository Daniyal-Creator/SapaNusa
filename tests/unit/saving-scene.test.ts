import { describe, expect, it } from "vitest";
import { AKSARA_SCRIPT } from "@/lib/saving-scene/aksara-script";
import { LESSON_SCRIPT, STACK_TOP } from "@/lib/saving-scene/lesson-script";
import { getSavingMascot } from "@/lib/saving-scene/mascot";
import {
  createScenePlayer,
  readPosture,
} from "@/lib/saving-scene/scene-player";
import {
  RESTING_BODY,
  SAVING_CYCLE_MS,
  type BodyPosture,
  type SceneScript,
} from "@/lib/saving-scene/scene-script";

const { rig } = getSavingMascot("jv");
const FRAME_MS = 16;
const IDLE_MS = 10_000;

function describeScene<Posture extends BodyPosture>(
  name: string,
  script: SceneScript<Posture>,
) {
  describe(`${name} scene`, () => {
    it("returns Nusa to the starting posture before the loop repeats", () => {
      const end = readPosture(script, "saving", SAVING_CYCLE_MS);
      for (const property of Object.keys(RESTING_BODY)) {
        const key = property as keyof BodyPosture;
        expect(end[key], property).toBeCloseTo(script.rest[key], 1);
      }
      const startHands = script.getHands(script.rest);
      const endHands = script.getHands(end);
      expect(endHands.left.x).toBeCloseTo(startHands.left.x, 0);
      expect(endHands.right.y).toBeCloseTo(startHands.right.y, 0);
    });

    it("plays the failure once, then stays confused with a question mark", () => {
      const player = createScenePlayer(script, rig);
      player.play("error", 0);
      expect(player.readFrame(FRAME_MS).posture.question).toBe(0);
      const idle = player.readFrame(IDLE_MS);
      expect(idle.posture.question).toBe(1);
      expect(idle.puppet.face).toBe("confused");
      expect(player.readFrame(IDLE_MS * 2).posture).toEqual(idle.posture);
    });

    it("moves the hands smoothly from saving into failure and back", () => {
      const player = createScenePlayer(script, rig);
      player.play("saving", 0);
      const saving = player.readFrame(700).arms.left.hand;
      player.play("error", 700);
      const failing = player.readFrame(700).arms.left.hand;
      expect(failing.x).toBeCloseTo(saving.x);
      expect(failing.y).toBeCloseTo(saving.y);
    });
  });
}

describeScene("lesson", LESSON_SCRIPT);
describeScene("aksara", AKSARA_SCRIPT);

describe("saved objects", () => {
  it("puts the book in the chest and refills the stack", () => {
    const end = readPosture(LESSON_SCRIPT, "saving", SAVING_CYCLE_MS);
    expect(end.bookX).toBeGreaterThan(STACK_TOP.x);
    expect(end.refill).toBe(1);
  });

  it("keeps the book in Nusa's hands when saving fails", () => {
    const idle = readPosture(LESSON_SCRIPT, "error", IDLE_MS);
    expect(idle.leftGrip).toBe(1);
    expect(idle.rightGrip).toBe(1);
  });
});
