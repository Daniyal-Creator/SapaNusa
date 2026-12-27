import { type ArmPose, poseArm } from "@/lib/invitation-scene/arm-pose";
import { readTrack } from "@/lib/invitation-scene/keyframe-track";
import { SHOULDERS, type ArmSide } from "@/lib/invitation-scene/mascot";
import { getEyeOpenness } from "@/lib/nusa-face";
import type { PuppetFrame } from "@/lib/nusa-puppet";
import { NUSA_JOINTS, type NusaJoint, type NusaRig } from "@/lib/nusa-rig";
import {
  applyAffine,
  buildJointMatrices,
  STILL_JOINT,
  type JointMotion,
} from "@/lib/nusa-skeleton";
import {
  type BodyPosture,
  type FaceCue,
  SAVING_CYCLE_MS,
  type SavingClip,
  type SceneScript,
} from "./scene-script";

export type SceneFrame<Posture> = {
  posture: Posture;
  puppet: PuppetFrame;
  arms: Record<ArmSide, ArmPose>;
};

export type ScenePlayer<Posture> = {
  /** Memulai adegan; sikap yang sedang tampil melebur halus ke adegan baru. */
  play: (clip: SavingClip, nowMs: number) => void;
  readFrame: (nowMs: number) => SceneFrame<Posture>;
};

const CLIP_BLEND_MS = 320;
const SEATED_DROP = 60;
// Ekor bertumpu di lantai saat Nusa duduk, jadi tidak ikut turun sejauh badannya.
const SEATED_TAIL_LIFT = -40;

const BREATH_PERIOD_MS = 3200;
const BREATH_HEAD_SHIFT = 3;
const TAIL_PERIOD_MS = 3000;
const TAIL_SWAY_DEG = 4;
const TAIL_WAG_PERIOD_MS = 420;
const TAIL_WAG_DEG = 9;
const EYE_LOOK_RANGE = 17;
const HEAD_LOOK_SHIFT = 6;
const FULL_TURN = 2 * Math.PI;

const RESTING_FACE: FaceCue = { atMs: 0, face: null, mouth: "smile" };

export function createScenePlayer<Posture extends BodyPosture>(
  script: SceneScript<Posture>,
  rig: NusaRig,
): ScenePlayer<Posture> {
  let clip: SavingClip = "saving";
  let startedAt = 0;
  let blendFrom: Posture | null = null;
  let shown: Posture | null = null;

  return {
    play(nextClip, nowMs) {
      clip = nextClip;
      startedAt = nowMs;
      blendFrom = shown;
    },
    readFrame(nowMs) {
      const elapsedMs = Math.max(nowMs - startedAt, 0);
      const clipMs =
        clip === "saving" ? elapsedMs % SAVING_CYCLE_MS : elapsedMs;
      const target = readPosture(script, clip, clipMs);
      shown = blendFrom
        ? blendPostures(blendFrom, target, elapsedMs / CLIP_BLEND_MS)
        : target;
      return toSceneFrame(script, rig, {
        posture: shown,
        face: readFace(script.clips[clip].faces, clipMs),
        clockMs: nowMs,
      });
    },
  };
}

export function readPosture<Posture extends BodyPosture>(
  { rest, clips }: SceneScript<Posture>,
  clip: SavingClip,
  clipMs: number,
): Posture {
  const { tracks } = clips[clip];
  return mapPosture(rest, (property, restValue) => {
    const track = tracks[property];
    return track ? readTrack(track, restValue, clipMs) : restValue;
  });
}

function blendPostures<Posture extends BodyPosture>(
  from: Posture,
  to: Posture,
  progress: number,
): Posture {
  if (progress >= 1) return to;
  const weight = progress * progress * (3 - 2 * progress);
  return mapPosture(
    to,
    (property, value) =>
      (from[property] as number) * (1 - weight) + value * weight,
  );
}

function mapPosture<Posture extends BodyPosture>(
  posture: Posture,
  getValue: (property: keyof Posture, value: number) => number,
): Posture {
  const entries = Object.entries(posture).map(([property, value]) => [
    property,
    getValue(property as keyof Posture, value),
  ]);
  return Object.fromEntries(entries) as Posture;
}

function readFace(faces: readonly FaceCue[], clipMs: number): FaceCue {
  return faces.findLast(({ atMs }) => clipMs >= atMs) ?? RESTING_FACE;
}

type SceneMoment<Posture> = {
  posture: Posture;
  face: FaceCue;
  clockMs: number;
};

function toSceneFrame<Posture extends BodyPosture>(
  { getHands, isSeated }: SceneScript<Posture>,
  rig: NusaRig,
  { posture, face, clockMs }: SceneMoment<Posture>,
): SceneFrame<Posture> {
  const joints = toJoints(posture, clockMs, isSeated);
  const { torso } = buildJointMatrices(rig.pivots, joints);
  const hands = getHands(posture);
  const placeShoulder = (side: ArmSide) =>
    applyAffine(torso, SHOULDERS[side].x, SHOULDERS[side].y);

  return {
    posture,
    puppet: toPuppetFrame(posture, joints, face, clockMs),
    // Benda yang dipegang tidak ikut miring bersama badan, jadi lengan dihitung dalam koordinat panggung.
    arms: {
      left: poseArm(placeShoulder("left"), hands.left, posture.leftBend),
      right: poseArm(placeShoulder("right"), hands.right, posture.rightBend),
    },
  };
}

function toPuppetFrame(
  posture: BodyPosture,
  joints: Record<NusaJoint, JointMotion>,
  { face, mouth }: FaceCue,
  clockMs: number,
): PuppetFrame {
  // Busana tanpa gambar wajah senang tetap tampak senang lewat mata terpejam.
  const openness =
    face === "happy"
      ? 0
      : Math.min(getEyeOpenness(clockMs), posture.eyeOpenness);
  return {
    joints,
    eyes: { left: openness, right: openness },
    gaze: {
      x: posture.gazeX * EYE_LOOK_RANGE,
      y: posture.gazeY * EYE_LOOK_RANGE,
    },
    mouth,
    brows: { lift: posture.browLift, tilt: posture.browTilt },
    face,
  };
}

function wave(clockMs: number, periodMs: number) {
  return Math.sin((clockMs / periodMs) * FULL_TURN);
}

function toJoints(
  posture: BodyPosture,
  clockMs: number,
  isSeated: boolean,
): Record<NusaJoint, JointMotion> {
  const joints = Object.fromEntries(
    NUSA_JOINTS.map((joint) => [joint, { ...STILL_JOINT }]),
  ) as Record<NusaJoint, JointMotion>;
  joints.body.offsetY = posture.bodyLift + (isSeated ? SEATED_DROP : 0);
  joints.body.rotation = posture.bodyTurn;
  joints.head.rotation = posture.headTurn;
  joints.head.offsetX = posture.gazeX * HEAD_LOOK_SHIFT;
  joints.head.offsetY =
    posture.headDrop + wave(clockMs, BREATH_PERIOD_MS) * BREATH_HEAD_SHIFT;
  joints.tail.offsetY = isSeated ? SEATED_TAIL_LIFT : 0;
  joints.tail.rotation =
    wave(clockMs, TAIL_PERIOD_MS) * TAIL_SWAY_DEG +
    wave(clockMs, TAIL_WAG_PERIOD_MS) * TAIL_WAG_DEG * posture.tailWag;
  return joints;
}
