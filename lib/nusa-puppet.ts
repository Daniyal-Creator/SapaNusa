import { getEyeOpenness, getTalkingMouth } from "@/lib/nusa-face";
import {
  NUSA_JOINTS,
  type NusaFace,
  type NusaJoint,
  type NusaMouth,
  type RigPoint,
} from "@/lib/nusa-rig";
import {
  getCostumeMood,
  isArticulatedOutfit,
  type CostumeMood,
  type NusaOutfit,
} from "@/lib/nusa-outfit";
import { STILL_JOINT, type JointMotion } from "@/lib/nusa-skeleton";
import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";

// Ekspresi Nusa bersendi (Sunda, Jawa, dan busana daerah yang tangan-kakinya terpisah) disusun dari sudut sendi, bentuk mulut, alis, dan mata.
// Arah putaran mengikuti layar: positif searah jarum jam, jadi tangan kiri gambar terangkat dengan sudut positif dan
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

/** Wajah ekspresi yang digambar utuh, dipakai bila busananya punya gambar wajah itu. */
type FaceChange = {
  face: NusaFace;
  /** Hanya selama Nusa bereaksi atau berbicara, lalu kembali ke wajah netral. */
  brief?: boolean;
  /** Wajah sekilas di awal reaksi, misalnya kaget dulu sebelum senang. */
  leadIn?: NusaFace;
};

type Expression = {
  posture: Posture;
  gestures: readonly Gesture[];
  mouth: NusaMouth;
  brows: BrowShape | null;
  /** Keterbukaan mata selama bereaksi atau berbicara, misalnya terpejam senang atau mengedip. */
  eyes: EyePair;
  /** Keterbukaan mata setelah reaksinya selesai; bawaannya melek (dan tetap berkedip). */
  restingEyes?: EyePair;
  /** Kepala naik-turun pelan mengikuti napas, supaya Nusa yang berdiri diam tidak tampak membeku. */
  breathes?: boolean;
  face?: FaceChange;
};

export type PuppetFrame = {
  joints: Record<NusaJoint, JointMotion>;
  eyes: EyePair;
  /** Geser bola mata dalam piksel rakitan. */
  gaze: RigPoint;
  mouth: NusaMouth;
  brows: BrowShape | null;
  /** Wajah ekspresi yang sedang tampil; null berarti wajah netral. */
  face: NusaFace | null;
};

export type PuppetScene = {
  outfit: NusaOutfit;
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
const HALF_OPEN_EYES: EyePair = { left: 0.55, right: 0.55 };
const OPPOSITE_PHASE = 0.5;

// Senang: kedua tangan terangkat sambil memantul tiga kali dengan senyum lebar dan mata terpejam (^ ^).
const HAPPY_MOTION: Expression = {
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
};

const CHEER_MOTION: Expression = {
  ...HAPPY_MOTION,
  eyes: OPEN_EYES,
  brows: { lift: 6, tilt: 0 },
};

// Lengan Nusa di hero terentang hampir mendatar tanpa menekuk siku. Potongan tangan bawah menyatu
// dengan telapaknya, jadi siku yang menekuk tinggi membuat tangan tampak menempel di atas lengan baju.
const LEVEL_ARM_DEG = 30;

const ARTICULATED_EXPRESSIONS: Record<NusaPose, Expression> = {
  // Diam: berdiri santai dengan senyum tertutup; hanya bernapas, berkedip, dan mengayun ekor.
  calm: {
    posture: {},
    gestures: [],
    mouth: "smile",
    brows: null,
    eyes: OPEN_EYES,
    breathes: true,
  },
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
  happy: { ...HAPPY_MOTION, face: { face: "happy", brief: true } },
  // Busananya baru berganti: kaget sekilas, lalu senang.
  delighted: {
    ...HAPPY_MOTION,
    face: { face: "happy", brief: true, leadIn: "surprised" },
  },
  // Gembira seperti senang tetapi mata tetap melek dan alis sedikit terangkat.
  cheer: CHEER_MOTION,
  // Nusa di hero melambai dari bahu, jadi lengan baju dan telapaknya selalu bergerak menyambung.
  "welcome-wave": {
    posture: { "upper-arm-left": { rotation: LEVEL_ARM_DEG } },
    gestures: [
      {
        joint: "upper-arm-left",
        property: "rotation",
        amplitude: 10,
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
  "welcome-cheer": {
    ...CHEER_MOTION,
    posture: {
      "upper-arm-left": { rotation: LEVEL_ARM_DEG },
      "upper-arm-right": { rotation: -LEVEL_ARM_DEG },
    },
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
    face: { face: "surprised", brief: true },
  },
  // Bingung: kepala miring sambil mengangkat bahu, kedua telapak sedikit terbuka. Lengan tidak
  // diangkat tinggi, karena pangkal lengan baju busana daerah tidak digambar untuk sudut setinggi itu.
  confused: {
    posture: {
      head: { rotation: -7 },
      "upper-arm-left": { rotation: 12 },
      "upper-arm-right": { rotation: -12 },
      "forearm-left": { rotation: 28 },
      "forearm-right": { rotation: -28 },
    },
    gestures: [
      {
        joint: "body",
        property: "offsetY",
        amplitude: -6,
        periodMs: 500,
        repeats: 1,
      },
    ],
    mouth: "smile",
    brows: { lift: 8, tilt: 10 },
    eyes: OPEN_EYES,
    face: { face: "confused" },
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
  sad: {
    posture: { head: { rotation: -5, offsetY: 6 } },
    gestures: [],
    mouth: "o",
    brows: { lift: 2, tilt: 14 },
    eyes: OPEN_EYES,
    face: { face: "sad" },
  },
  bored: {
    posture: { head: { rotation: 8 } },
    gestures: [],
    mouth: "smile",
    brows: { lift: -4, tilt: 0 },
    eyes: HALF_OPEN_EYES,
    restingEyes: HALF_OPEN_EYES,
    face: { face: "bored" },
  },
};

// Tangan, kaki, dan ekor busana yang digambar utuh menyatu dengan gambar badan (lihat
// nusa-costume-rigs). Jadi ekspresinya berupa gerak seluruh badan dan kepala saja; wajahnya memakai
// mata terpejam dan mulut dari gambarnya sendiri.
const COSTUME_EXPRESSIONS: Record<CostumeMood, Expression> = {
  happy: {
    posture: {},
    gestures: [
      {
        joint: "body",
        property: "offsetY",
        amplitude: -10,
        periodMs: 420,
        repeats: 2,
        oneWay: true,
      },
      {
        joint: "body",
        property: "rotation",
        amplitude: 3,
        periodMs: 840,
        repeats: 1,
      },
    ],
    mouth: "smile",
    brows: null,
    eyes: CLOSED_EYES,
  },
  sad: {
    posture: { head: { offsetY: 6 } },
    gestures: [
      {
        joint: "head",
        property: "rotation",
        amplitude: 2,
        periodMs: 1800,
        repeats: 1,
      },
    ],
    mouth: "smile",
    brows: null,
    eyes: OPEN_EYES,
  },
  bored: {
    posture: { head: { rotation: 4 } },
    gestures: [
      {
        joint: "body",
        property: "offsetY",
        amplitude: 4,
        periodMs: 1400,
        repeats: 1,
        oneWay: true,
      },
    ],
    mouth: "smile",
    brows: null,
    eyes: OPEN_EYES,
  },
};

// Busana yang digambar utuh bergerak sebagai satu badan, tetapi wajah kaget dan bingungnya
// mengikuti wajah ekspresi yang sama dengan Nusa bersendi.
function getExpression(outfit: NusaOutfit, pose: NusaPose): Expression {
  if (isArticulatedOutfit(outfit)) return ARTICULATED_EXPRESSIONS[pose];
  const bodyMotion = COSTUME_EXPRESSIONS[getCostumeMood(pose)];
  return { ...bodyMotion, face: ARTICULATED_EXPRESSIONS[pose].face };
}

// Bagian di bawah dagu busana daerah hanya isian perkiraan. Kepala yang menoleh atau bergeser
// dibatasi dan sekaligus diturunkan sedikit, supaya dagunya tetap menutupi kerah.
const COSTUME_HEAD_MAX_DEG = 4;
const COSTUME_HEAD_MAX_SHIFT = 3;
const COSTUME_HEAD_SINK_PER_DEG = 3;
const COSTUME_HEAD_SINK_PER_SHIFT = 2;

// Mata terpejam senang atau mengedip hanya selama Nusa bereaksi, paling tidak selama ini, lalu
// Nusa melek lagi supaya tidak tampak terpejam terus.
const REACTION_FACE_MS = 1500;
const LEAD_IN_FACE_MS = 600;

const POSTURE_BLEND_MS = 350;
const TAIL_SWAY: Swing = { amplitude: 4, periodMs: 3200 };
const BREATH: Swing = { amplitude: 2, periodMs: 3600 };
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

function isReacting({ sinceReactionMs, talkDurationMs }: PuppetTiming) {
  return sinceReactionMs < Math.max(talkDurationMs, REACTION_FACE_MS);
}

function getExpressionEyes(
  expression: Expression,
  timing: PuppetTiming,
): EyePair {
  if (isReacting(timing)) return expression.eyes;
  return expression.restingEyes ?? OPEN_EYES;
}

function getExpressionFace(
  { face }: Expression,
  timing: PuppetTiming,
): NusaFace | null {
  if (!face) return null;
  if (face.leadIn && timing.sinceReactionMs < LEAD_IN_FACE_MS) {
    return face.leadIn;
  }
  if (face.brief && !isReacting(timing)) return null;
  return face.face;
}

function clamp(value: number, limit: number) {
  return Math.min(Math.max(value, -limit), limit);
}

function limitCostumeHead(head: JointMotion) {
  head.rotation = clamp(head.rotation, COSTUME_HEAD_MAX_DEG);
  head.offsetX = clamp(head.offsetX, COSTUME_HEAD_MAX_SHIFT);
  head.offsetY +=
    Math.abs(head.rotation) * COSTUME_HEAD_SINK_PER_DEG +
    Math.abs(head.offsetX) * COSTUME_HEAD_SINK_PER_SHIFT;
}

export function getPuppetFrame(
  { outfit, pose, previousPose, cue }: PuppetScene,
  timing: PuppetTiming,
): PuppetFrame {
  const expression = getExpression(outfit, pose);
  const joints = blendPostures(
    getExpression(outfit, previousPose).posture,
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
  // Tangan, kaki, dan ekor busana daerah menyatu dengan gambar badan, jadi hanya ekor Nusa bersendi
  // yang berayun.
  const isArticulated = isArticulatedOutfit(outfit);
  if (isArticulated) {
    joints.tail.rotation += swing(TAIL_SWAY, timing.clockMs);
  }
  if (expression.breathes) {
    joints.head.offsetY += swing(BREATH, timing.clockMs);
  }

  const cueFace = cue ? applyCue(joints.head, cue, timing.sinceReactionMs) : {};
  const look = cueFace.look ?? timing.look;
  joints.head.offsetX += look.x * HEAD_LOOK_SHIFT;
  if (!isArticulated) limitCostumeHead(joints.head);

  const blink = getEyeOpenness(timing.clockMs);
  const eyes = getExpressionEyes(expression, timing);
  return {
    joints,
    eyes: {
      left: Math.min(blink, eyes.left),
      right: Math.min(blink, eyes.right),
    },
    gaze: { x: look.x * EYE_LOOK_RANGE, y: look.y * EYE_LOOK_RANGE },
    mouth: getTalkingMouth(
      expression.mouth,
      timing.sinceReactionMs,
      timing.talkDurationMs,
    ),
    brows: cueFace.brows ?? expression.brows,
    face: getExpressionFace(expression, timing),
  };
}
