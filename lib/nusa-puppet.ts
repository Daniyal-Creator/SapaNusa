import { getEyeOpenness, getTalkingMouth } from "@/lib/nusa-face";
import {
  NUSA_JOINTS,
  type NusaJoint,
  type NusaMouth,
  type RigPoint,
} from "@/lib/nusa-rig";
import { STILL_JOINT, type JointMotion } from "@/lib/nusa-skeleton";
import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";

// Ekspresi Nusa disusun dari sudut sendi, bentuk mulut, alis, dan mata. Arah putaran mengikuti
// layar: positif searah jarum jam, jadi tangan kiri gambar terangkat dengan sudut positif dan
// tangan kanan dengan sudut negatif. Geser dalam piksel rakitan; y negatif berarti naik.

type JointProperty = keyof JointMotion;
type Posture = Partial<Record<NusaJoint, Partial<JointMotion>>>;

type Swing = { amplitude: number; periodMs: number; phase?: number };

/** Gerakan yang diputar beberapa kali setiap ada reaksi baru, lalu berhenti di sikap diam. */
type Gesture = Swing & {
  joint: NusaJoint;
  property: JointProperty;
  repeats: number;
  /** Bergerak ke satu arah lalu kembali, seperti lompatan, bukan bolak-balik. */
  oneWay?: boolean;
};

/** lift dalam piksel ke atas; tilt dalam derajat, positif berarti ujung dalam alis naik (cemas). */
export type BrowShape = { lift: number; tilt: number };

export type EyePair = { left: number; right: number };

type Expression = {
  posture: Posture;
  gestures: readonly Gesture[];
  mouth: NusaMouth;
  brows: BrowShape | null;
  /** Keterbukaan mata bawaan ekspresi, misalnya terpejam senang atau mengedip. */
  eyes: EyePair;
};

export type PuppetFrame = {
  joints: Record<NusaJoint, JointMotion>;
  eyes: EyePair;
  /** Geser bola mata dalam piksel rakitan. */
  gaze: RigPoint;
  mouth: NusaMouth;
  brows: BrowShape | null;
};

export type PuppetScene = {
  pose: NusaPose;
  /** Pose sebelumnya, supaya sikap tubuh berpindah halus alih-alih melompat. */
  previousPose: NusaPose;
  cue?: NusaCue;
};

export type PuppetTiming = {
  sinceReactionMs: number;
  sincePoseChangeMs: number;
  /** Jam yang terus berjalan, untuk kedip dan ayunan ekor. */
  clockMs: number;
  talkDurationMs: number;
  /** Arah pandang, −1 sampai 1 di tiap sumbu; (0, 0) menatap lurus. */
  look: RigPoint;
};

export const LOOK_AHEAD: RigPoint = { x: 0, y: 0 };

/** Waktu untuk gambar diam: semua gerakan sudah selesai, mata terbuka, ekor lurus. */
export const SETTLED_TIMING: PuppetTiming = {
  sinceReactionMs: Number.POSITIVE_INFINITY,
  sincePoseChangeMs: Number.POSITIVE_INFINITY,
  clockMs: 0,
  talkDurationMs: 0,
  look: LOOK_AHEAD,
};

const OPEN_EYES: EyePair = { left: 1, right: 1 };
const CLOSED_EYES: EyePair = { left: 0, right: 0 };
const OPPOSITE_PHASE = 0.5;

const EXPRESSIONS: Record<NusaPose, Expression> = {
  greeting: {
    posture: {
      "upper-arm-left": { rotation: 60 },
      "forearm-left": { rotation: 30 },
    },
    gestures: [
      {
        joint: "forearm-left",
        property: "rotation",
        amplitude: 16,
        periodMs: 520,
        repeats: 3,
      },
      {
        joint: "head",
        property: "rotation",
        amplitude: 3,
        periodMs: 1200,
        repeats: 1,
      },
    ],
    mouth: "grin",
    brows: null,
    eyes: OPEN_EYES,
  },
  asking: {
    posture: {
      head: { rotation: 7 },
      "upper-arm-right": { rotation: -50 },
      "forearm-right": { rotation: -30 },
    },
    gestures: [
      {
        joint: "head",
        property: "rotation",
        amplitude: 3,
        periodMs: 1600,
        repeats: 1,
      },
    ],
    mouth: "smile",
    brows: { lift: 10, tilt: 0 },
    eyes: OPEN_EYES,
  },
  confused: {
    posture: {
      head: { rotation: -9 },
      "upper-arm-left": { rotation: 35 },
      "forearm-left": { rotation: 90 },
    },
    gestures: [
      {
        joint: "forearm-left",
        property: "rotation",
        amplitude: 6,
        periodMs: 400,
        repeats: 3,
      },
    ],
    mouth: "o",
    brows: { lift: 4, tilt: 12 },
    eyes: OPEN_EYES,
  },
  happy: {
    posture: {
      "upper-arm-left": { rotation: 55 },
      "forearm-left": { rotation: 20 },
      "upper-arm-right": { rotation: -55 },
      "forearm-right": { rotation: -20 },
    },
    gestures: [
      {
        joint: "body",
        property: "offsetY",
        amplitude: -18,
        periodMs: 420,
        repeats: 3,
        oneWay: true,
      },
      {
        joint: "upper-arm-left",
        property: "rotation",
        amplitude: 8,
        periodMs: 420,
        repeats: 3,
      },
      {
        joint: "upper-arm-right",
        property: "rotation",
        amplitude: 8,
        periodMs: 420,
        repeats: 3,
        phase: OPPOSITE_PHASE,
      },
    ],
    mouth: "grin",
    brows: null,
    eyes: CLOSED_EYES,
  },
  surprised: {
    posture: {
      "upper-arm-left": { rotation: 40 },
      "forearm-left": { rotation: -15 },
      "upper-arm-right": { rotation: -40 },
      "forearm-right": { rotation: 15 },
    },
    gestures: [
      {
        joint: "body",
        property: "offsetY",
        amplitude: -14,
        periodMs: 500,
        repeats: 1,
        oneWay: true,
      },
    ],
    mouth: "o",
    brows: { lift: 22, tilt: 0 },
    eyes: OPEN_EYES,
  },
  "thumbs-up": {
    posture: {
      "upper-arm-right": { rotation: -55 },
      "forearm-right": { rotation: -35 },
    },
    gestures: [
      {
        joint: "forearm-right",
        property: "rotation",
        amplitude: 8,
        periodMs: 700,
        repeats: 1,
      },
    ],
    mouth: "grin",
    brows: null,
    eyes: { left: 1, right: 0 },
  },
  jumping: {
    posture: {
      "upper-arm-left": { rotation: 65 },
      "forearm-left": { rotation: 25 },
      "upper-arm-right": { rotation: -65 },
      "forearm-right": { rotation: -25 },
      "leg-left": { rotation: 8 },
      "leg-right": { rotation: -8 },
    },
    gestures: [
      {
        joint: "body",
        property: "offsetY",
        amplitude: -40,
        periodMs: 450,
        repeats: 3,
        oneWay: true,
      },
      {
        joint: "upper-arm-left",
        property: "rotation",
        amplitude: 10,
        periodMs: 450,
        repeats: 3,
      },
      {
        joint: "upper-arm-right",
        property: "rotation",
        amplitude: 10,
        periodMs: 450,
        repeats: 3,
        phase: OPPOSITE_PHASE,
      },
    ],
    mouth: "grin",
    brows: null,
    eyes: OPEN_EYES,
  },
};

const POSTURE_BLEND_MS = 350;
const TAIL_SWAY: Swing = { amplitude: 4, periodMs: 3200 };
const EYE_LOOK_RANGE = 12;
const HEAD_LOOK_SHIFT = 6;

const NOD_MS = 380;
const NOD_COUNT = 2;
const NOD_DEPTH = 12;
const SHAKE_MS = 260;
const SHAKE_COUNT = 3;
const SHAKE_DEG = 6;
const SHAKE_SHIFT = 5;
const THINK_DEG = -8;
const THINK_SETTLE_MS = 500;
const THINK_SWAY: Swing = { amplitude: 1.5, periodMs: 2400 };
const THINK_BROWS: BrowShape = { lift: 8, tilt: 10 };
const THINK_LOOK: RigPoint = { x: 0.6, y: -0.7 };

const FULL_TURN = 2 * Math.PI;

function swing({ amplitude, periodMs, phase = 0 }: Swing, timeMs: number) {
  if (!Number.isFinite(timeMs)) return 0;
  return amplitude * Math.sin((timeMs / periodMs + phase) * FULL_TURN);
}

// Gerakan berhenti tepat di akhir putaran penuh, saat nilainya kembali nol, jadi tidak ada lompatan.
function gestureValue(gesture: Gesture, sinceReactionMs: number) {
  if (sinceReactionMs >= gesture.repeats * gesture.periodMs) return 0;
  if (!gesture.oneWay) return swing(gesture, sinceReactionMs);
  const hop = Math.sin((sinceReactionMs / gesture.periodMs) * Math.PI);
  return gesture.amplitude * Math.abs(hop);
}

function smoothstep(progress: number) {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return clamped * clamped * (3 - 2 * clamped);
}

function readPosture(posture: Posture, joint: NusaJoint): JointMotion {
  return { ...STILL_JOINT, ...posture[joint] };
}

function blendPostures(
  from: Posture,
  to: Posture,
  progress: number,
): Record<NusaJoint, JointMotion> {
  const weight = smoothstep(progress);
  const mix = (start: number, end: number) => start + (end - start) * weight;
  const joints = {} as Record<NusaJoint, JointMotion>;
  for (const joint of NUSA_JOINTS) {
    const start = readPosture(from, joint);
    const end = readPosture(to, joint);
    joints[joint] = {
      rotation: mix(start.rotation, end.rotation),
      offsetX: mix(start.offsetX, end.offsetX),
      offsetY: mix(start.offsetY, end.offsetY),
    };
  }
  return joints;
}

type CueFace = { brows?: BrowShape; look?: RigPoint };

// Mengangguk tanda setuju, menggeleng tanda ada yang salah, memiringkan kepala saat menimbang.
// Isyarat kepala menggantikan gerak kepala bawaan ekspresi supaya keduanya tidak bertabrakan.
function applyCue(
  head: JointMotion,
  cue: NusaCue,
  sinceReactionMs: number,
): CueFace {
  switch (cue) {
    case "nod": {
      if (sinceReactionMs >= NOD_MS * NOD_COUNT) return {};
      const dip = Math.sin((sinceReactionMs / NOD_MS) * Math.PI);
      head.offsetY += NOD_DEPTH * dip * dip;
      return {};
    }
    case "shake": {
      if (sinceReactionMs >= SHAKE_MS * SHAKE_COUNT) return {};
      const turn = Math.sin((sinceReactionMs / SHAKE_MS) * FULL_TURN);
      head.rotation += SHAKE_DEG * turn;
      head.offsetX += SHAKE_SHIFT * turn;
      return {};
    }
    case "think": {
      const settle = smoothstep(sinceReactionMs / THINK_SETTLE_MS);
      head.rotation += THINK_DEG * settle + swing(THINK_SWAY, sinceReactionMs);
      return { brows: THINK_BROWS, look: THINK_LOOK };
    }
  }
}

export function getPuppetFrame(
  { pose, previousPose, cue }: PuppetScene,
  timing: PuppetTiming,
): PuppetFrame {
  const expression = EXPRESSIONS[pose];
  const joints = blendPostures(
    EXPRESSIONS[previousPose].posture,
    expression.posture,
    timing.sincePoseChangeMs / POSTURE_BLEND_MS,
  );
  for (const gesture of expression.gestures) {
    if (cue && gesture.joint === "head") continue;
    joints[gesture.joint][gesture.property] += gestureValue(
      gesture,
      timing.sinceReactionMs,
    );
  }
  joints.tail.rotation += swing(TAIL_SWAY, timing.clockMs);

  const cueFace = cue ? applyCue(joints.head, cue, timing.sinceReactionMs) : {};
  const look = cueFace.look ?? timing.look;
  joints.head.offsetX += look.x * HEAD_LOOK_SHIFT;

  const blink = getEyeOpenness(timing.clockMs);
  return {
    joints,
    eyes: {
      left: Math.min(blink, expression.eyes.left),
      right: Math.min(blink, expression.eyes.right),
    },
    gaze: { x: look.x * EYE_LOOK_RANGE, y: look.y * EYE_LOOK_RANGE },
    mouth: getTalkingMouth(
      expression.mouth,
      timing.sinceReactionMs,
      timing.talkDurationMs,
    ),
    brows: cueFace.brows ?? expression.brows,
  };
}
