import { getEyeOpenness } from "@/lib/nusa-face";
import type { PuppetFrame } from "@/lib/nusa-puppet";
import {
  NUSA_JOINTS,
  type NusaFace,
  type NusaJoint,
  type NusaMouth,
  type RigBox,
  type RigPoint,
} from "@/lib/nusa-rig";
import { STILL_JOINT, type JointMotion } from "@/lib/nusa-skeleton";
import { poseArm, type ArmPose } from "./arm-pose";
import {
  ENVELOPE_SIZE,
  FOLDED_LETTER_SIZE,
  getEnvelopeBox,
  getFoldedLetterBox,
  HIDDEN_LETTER_RISE,
} from "./envelope";
import { readTrack, type Track } from "./keyframe-track";
import { INVITATION_RIG, SHOULDERS, type ArmSide } from "./mascot";
import type { ScenePhase } from "./scene-phase";

// Gerak Nusa dan amplop ditulis sebagai jalur nilai per fase. Tiap fase dimulai dari sikap akhir
// fase sebelumnya, jadi seluruh adegan tersambung tanpa lompatan. Jarak dalam piksel rakitan,
// sudut dalam derajat (positif searah jarum jam), dan waktu dalam milidetik sejak fase dimulai.

const RESTING_POSTURE = {
  headTurn: 0,
  headDrop: 0,
  bodyLift: 0,
  bodyTurn: 0,
  gazeX: 0,
  gazeY: 0,
  browLift: 0,
  browTilt: 0,
  eyeOpenness: 1,
  envelopeX: 510,
  envelopeY: 712,
  envelopeTurn: 0,
  /** 0 menghadap pengguna, 180 terbalik dengan bagian terbuka di bawah. */
  envelopeFlip: 0,
  /** 0 tertutup, 180 terbuka penuh ke atas. */
  flapOpening: 0,
  sealBreak: 0,
  /** 0 pas di dalam amplop, 1 ditarik penuh; nilai awalnya tersembunyi di balik kantong depan. */
  letterRise: HIDDEN_LETTER_RISE,
  /** Cahaya hangat dari dalam amplop. */
  glow: 0,
  /** Garis gerak di sekitar amplop saat dikocok. */
  motionLines: 0,
  // 1 berarti telapak memegang tepi amplop, 0 berarti menuju titik bebasnya sendiri.
  leftGrip: 1,
  leftHandX: 283,
  leftHandY: 663,
  rightGrip: 1,
  rightHandX: 739,
  rightHandY: 664,
  /** 1 berarti telapak kanan memegang tepi surat dan ikut naik bersamanya. */
  rightPull: 0,
  /** Tinggi titik pegang dari tengah amplop. */
  gripDrop: 30,
  // Arah tekuk siku; lihat poseArm.
  leftBend: 1,
  rightBend: -1,
};

type Posture = typeof RESTING_POSTURE;
type PostureTracks = Partial<Record<keyof Posture, Track>>;

type FaceCue = { atMs: number; face: NusaFace | null; mouth: NusaMouth };

type PhaseScript = {
  startsAfter: ScenePhase | null;
  tracks: PostureTracks;
  faces: readonly FaceCue[];
  /** Kekuatan napas dan ayunan badan, 0 sampai 1. */
  idle: Track;
  /** Rentang waktu saat lengan kanan menjulur di depan badan, bukan dari balik amplop. */
  rightArmInFront?: readonly [fromMs: number, toMs: number];
};

const SEAL_POINT = { x: 516, y: 738 };

const PHASE_SCRIPTS: Record<ScenePhase, PhaseScript> = {
  preparing: { startsAfter: null, tracks: {}, faces: [], idle: [] },
  opening: {
    startsAfter: "preparing",
    tracks: {
      // Melirik amplop dengan penasaran, lalu menunduk untuk mengintip.
      gazeY: [
        [240, 0],
        [420, 0.9],
      ],
      // Kelopak sedikit turun supaya jelas matanya mengarah ke amplop.
      eyeOpenness: [
        [240, 1],
        [420, 0.86],
      ],
      headTurn: [
        [260, -1.5],
        [560, 6, "overshoot"],
        [1100, 4],
        [1500, -3],
      ],
      headDrop: [
        [260, -4],
        [560, 6],
        [1050, 0],
        [1500, 18],
      ],
      browLift: [
        [280, 0],
        [480, 12, "overshoot"],
      ],
      bodyTurn: [
        [700, -1.2],
        [900, 1.6, "overshoot"],
        [1200, 0],
      ],
      // Tangan kanan menjauh sedikit sebagai ancang-ancang, menekan segel, lalu mencungkilnya.
      rightGrip: [
        [280, 1],
        [480, 0],
        [1130, 0],
        [1380, 1],
      ],
      rightHandX: [
        [280, 704],
        [480, 728],
        [740, SEAL_POINT.x],
        [800, SEAL_POINT.x - 4],
        [1130, 736],
      ],
      rightHandY: [
        [280, 716],
        [480, 690],
        [740, SEAL_POINT.y],
        [800, SEAL_POINT.y + 6],
        [1130, 680],
      ],
      sealBreak: [
        [780, 0],
        [1180, 1],
      ],
      flapOpening: [
        [900, 0],
        [980, 14],
        [1340, 180, "overshoot"],
      ],
      envelopeY: [
        [780, 716],
        [900, 704],
        [1200, 712],
        [1500, 690],
      ],
    },
    faces: [{ atMs: 0, face: null, mouth: "smile" }],
    idle: [
      [400, 0],
      [1500, 1],
    ],
    rightArmInFront: [480, 1130],
  },
  peeking: {
    startsAfter: "opening",
    tracks: {},
    faces: [{ atMs: 0, face: null, mouth: "smile" }],
    idle: [],
  },
  reading: {
    startsAfter: "peeking",
    tracks: {
      headDrop: [
        [180, 24],
        [420, -10, "overshoot"],
        [600, 4],
        [1150, -8],
      ],
      headTurn: [
        [420, 3],
        [1150, 0],
      ],
      browLift: [[300, 7]],
      // Berkedip tepat saat ekspresi berganti supaya perubahannya terasa alami.
      eyeOpenness: [
        [150, 0.86],
        [210, 0],
        [290, 1.06],
        [420, 1],
        [680, 1],
        [760, 0],
      ],
      gazeY: [
        [560, 0.9],
        [900, 0.1],
      ],
      glow: [
        [260, 1],
        [900, 0.7],
        [1200, 0],
      ],
      bodyLift: [
        [200, 6],
        [380, -14],
        [520, 0],
        [620, 6],
        [900, -6],
        [1200, 0],
      ],
      rightGrip: [
        [300, 1],
        [560, 0],
      ],
      rightPull: [
        [300, 0],
        [560, 1],
      ],
      rightHandX: [[300, 700]],
      rightHandY: [[300, 660]],
      rightBend: [
        [520, -1],
        [900, 1],
      ],
      letterRise: [
        [180, HIDDEN_LETTER_RISE],
        [420, 0, "overshoot"],
        [600, -0.03],
        [1200, 1, "overshoot"],
      ],
      envelopeY: [
        [480, 712],
        [600, 722],
        [900, 730],
        [1200, 726],
      ],
    },
    faces: [
      { atMs: 0, face: null, mouth: "smile" },
      { atMs: 210, face: null, mouth: "o" },
      { atMs: 440, face: null, mouth: "grin" },
      { atMs: 760, face: "happy", mouth: "grin" },
    ],
    // Diam tepat sebelum surat lepas, supaya letaknya sama persis dengan surat di halaman.
    idle: [[900, 0]],
  },
  letter: {
    startsAfter: "reading",
    tracks: {
      // Mata membuka perlahan dari senyum terpejam, bukan tiba-tiba terbelalak.
      eyeOpenness: [
        [1900, 0],
        [2060, 1],
      ],
      leftGrip: [[260, 0]],
      leftHandX: [
        [320, 238],
        [900, 238],
        [1250, 288],
        [1650, 288],
        [2050, 236, "overshoot"],
      ],
      leftHandY: [
        [320, 500],
        [900, 500],
        [1250, 664],
        [1650, 664],
        [2050, 566, "overshoot"],
      ],
      leftBend: [
        [320, -1],
        [900, -1],
        [1250, 1],
        [1650, 1],
        [2050, -0.7],
      ],
      rightPull: [[260, 0]],
      rightHandX: [
        [320, 786],
        [900, 786],
        [1250, 742],
      ],
      rightHandY: [
        [320, 500],
        [900, 500],
        [1250, 670],
      ],
      rightBend: [
        [900, 1],
        [1250, -1],
      ],
      bodyLift: [
        [220, -26],
        [440, 0],
        [660, -18],
        [880, 0],
        [1100, 5],
        [1450, -12],
        [1750, 0, "overshoot"],
      ],
      bodyTurn: [
        [1100, 0],
        [1400, 5],
        [1800, -2, "overshoot"],
      ],
      headDrop: [[300, 0]],
      headTurn: [
        [1500, 4],
        [2050, -4, "overshoot"],
      ],
      gazeX: [
        [1700, 0],
        [2000, -0.7],
        [3200, -0.7],
        [3450, 0],
      ],
      gazeY: [[300, 0]],
      browLift: [[1800, 6]],
    },
    faces: [
      { atMs: 0, face: "happy", mouth: "grin" },
      { atMs: 1900, face: null, mouth: "grin" },
      { atMs: 4200, face: null, mouth: "smile" },
    ],
    idle: [
      [1800, 0],
      [2800, 1],
    ],
  },
  searching: {
    startsAfter: "peeking",
    tracks: {
      headDrop: [
        [260, 26],
        [450, 24],
        [700, 0, "overshoot"],
        [1500, 4],
        [1580, -2],
        [1700, 9],
        [1980, -2],
        [2100, 9],
        [2300, 2],
      ],
      headTurn: [
        [240, 3],
        [450, -4],
        [800, 9, "overshoot"],
        [1300, 5],
        [1500, 0],
        [2300, -3],
        [2650, -9, "overshoot"],
      ],
      gazeX: [
        [160, -0.5],
        [380, 0.6],
      ],
      eyeOpenness: [
        [400, 0.86],
        [470, 0],
        [540, 1],
      ],
      // Amplop diangkat sedikit sebelum dibalik; telapak tetap di kedua tepinya.
      envelopeY: [
        [900, 706],
        [1080, 676],
        [1500, 704, "overshoot"],
        [1590, 672],
        [1700, 732],
        [1900, 700],
        [1990, 668],
        [2100, 732],
        [2320, 706, "overshoot"],
      ],
      envelopeFlip: [
        [1040, 0],
        [1460, 180, "overshoot"],
      ],
      envelopeTurn: [
        [1500, 0],
        [1590, 5],
        [1700, -6],
        [1990, 5],
        [2100, -6],
        [2320, 0, "overshoot"],
      ],
      bodyLift: [
        [1000, 0],
        [1200, -6],
        [1500, 0],
        [1590, -12],
        [1700, 8],
        [1990, -12],
        [2100, 8],
        [2320, 0, "overshoot"],
      ],
      bodyTurn: [
        [1500, 0],
        [1590, -1.5],
        [1700, 1.5],
        [1990, -1.5],
        [2100, 1.5],
        [2320, 0],
      ],
      motionLines: [
        [1560, 0],
        [1680, 1],
        [1860, 0.35],
        [1980, 0.35],
        [2090, 1],
        [2360, 0],
      ],
    },
    faces: [
      { atMs: 0, face: null, mouth: "smile" },
      { atMs: 470, face: "confused", mouth: "smile" },
    ],
    idle: [],
  },
  empty: {
    startsAfter: "searching",
    tracks: {
      // Amplop turun ke tangan kiri, tangan kanan mengangkat telapak tanda tidak tahu.
      envelopeX: [[480, 456]],
      envelopeY: [[480, 736, "overshoot"]],
      envelopeTurn: [[480, -8, "overshoot"]],
      gripDrop: [[480, -40]],
      rightGrip: [
        [60, 1],
        [380, 0],
      ],
      rightHandX: [
        [60, 690],
        [480, 762, "overshoot"],
      ],
      rightHandY: [
        [60, 720],
        [480, 600, "overshoot"],
      ],
      rightBend: [
        [60, -1],
        [480, 1],
      ],
      headDrop: [[300, 0]],
      headTurn: [[420, 8, "overshoot"]],
      bodyLift: [
        [160, 5],
        [340, -8],
        [520, 0, "overshoot"],
      ],
      gazeX: [[200, 0]],
      gazeY: [[200, 0]],
    },
    faces: [{ atMs: 0, face: "confused", mouth: "smile" }],
    idle: [],
  },
};

const POSTURE_PROPERTIES = Object.keys(
  RESTING_POSTURE,
) as readonly (keyof Posture)[];

function readPosture(phase: ScenePhase, elapsedMs: number): Posture {
  const { startsAfter, tracks } = PHASE_SCRIPTS[phase];
  const start = startsAfter
    ? readPosture(startsAfter, Number.POSITIVE_INFINITY)
    : RESTING_POSTURE;
  const posture = { ...start };
  for (const property of POSTURE_PROPERTIES) {
    const track = tracks[property];
    if (track) {
      posture[property] = readTrack(track, start[property], elapsedMs);
    }
  }
  return posture;
}

const BREATH_PERIOD_MS = 3200;
const SWAY_PERIOD_MS = 4600;
const TAIL_PERIOD_MS = 3000;
const BREATH_HEAD_SHIFT = 3;
const BREATH_ENVELOPE_SHIFT = 2.5;
const SWAY_DEG = 0.9;
const TAIL_SWAY_DEG = 4;
const EYE_LOOK_RANGE = 17;
const HEAD_LOOK_SHIFT = 5;
const FULL_TURN = 2 * Math.PI;

function wave(clockMs: number, periodMs: number) {
  return Math.sin((clockMs / periodMs) * FULL_TURN);
}

function readIdleStrength(phase: ScenePhase, elapsedMs: number): number {
  const { startsAfter, idle } = PHASE_SCRIPTS[phase];
  const start = startsAfter
    ? readIdleStrength(startsAfter, Number.POSITIVE_INFINITY)
    : 0;
  return readTrack(idle, start, elapsedMs);
}

function addIdleMotion(posture: Posture, strength: number, clockMs: number) {
  const breath = wave(clockMs, BREATH_PERIOD_MS) * strength;
  posture.headDrop += breath * BREATH_HEAD_SHIFT;
  posture.envelopeY += breath * BREATH_ENVELOPE_SHIFT;
  posture.bodyTurn += wave(clockMs, SWAY_PERIOD_MS) * strength * SWAY_DEG;
}

// Kepala dan ekor menyusul gerakan badan sedikit terlambat, supaya tidak bergerak serempak seperti kayu.
const FOLLOW_THROUGH_DELAY_MS = 90;
const HEAD_DRAG = 0.35;
const TAIL_DRAG_PER_PX = 0.35;
const TAIL_DRAG_PER_DEG = 2.5;

type FollowThrough = { headDrop: number; tailTurn: number };

function getFollowThrough(
  phase: ScenePhase,
  elapsedMs: number,
  posture: Posture,
): FollowThrough {
  const earlier = readPosture(
    phase,
    Math.max(elapsedMs - FOLLOW_THROUGH_DELAY_MS, 0),
  );
  const lift = posture.bodyLift - earlier.bodyLift;
  const turn = posture.bodyTurn - earlier.bodyTurn;
  return {
    headDrop: -lift * HEAD_DRAG,
    tailTurn: -lift * TAIL_DRAG_PER_PX - turn * TAIL_DRAG_PER_DEG,
  };
}

export type EnvelopeFrame = {
  center: RigPoint;
  turn: number;
  flip: number;
  flapOpening: number;
  sealBreak: number;
  letterRise: number;
  glow: number;
  motionLines: number;
};

export type SceneFrame = {
  puppet: PuppetFrame;
  arms: Record<ArmSide, ArmPose>;
  isRightArmInFront: boolean;
  /** null setelah surat keluar dan amplopnya sudah berpindah ke belakang surat. */
  envelope: EnvelopeFrame | null;
};

export type SceneTiming = {
  phase: ScenePhase;
  /** Lama fase berjalan; Infinity untuk sikap akhirnya. */
  elapsedMs: number;
  /** Jam yang terus berjalan, untuk napas, kedip, dan ayunan ekor. */
  clockMs: number;
};

export function getSceneFrame({
  phase,
  elapsedMs,
  clockMs,
}: SceneTiming): SceneFrame {
  const posture = readPosture(phase, elapsedMs);
  const { faces, rightArmInFront } = PHASE_SCRIPTS[phase];
  const followThrough = getFollowThrough(phase, elapsedMs, posture);
  posture.headDrop += followThrough.headDrop;
  addIdleMotion(posture, readIdleStrength(phase, elapsedMs), clockMs);

  return {
    puppet: toPuppetFrame(
      posture,
      followThrough.tailTurn,
      readFace(faces, elapsedMs),
      clockMs,
    ),
    arms: {
      left: poseArm(
        SHOULDERS.left,
        getHandTarget(posture, "left"),
        posture.leftBend,
      ),
      right: poseArm(
        SHOULDERS.right,
        getHandTarget(posture, "right"),
        posture.rightBend,
      ),
    },
    isRightArmInFront:
      rightArmInFront !== undefined &&
      elapsedMs >= rightArmInFront[0] &&
      elapsedMs < rightArmInFront[1],
    envelope: phase === "letter" ? null : toEnvelopeFrame(posture),
  };
}

const RESTING_FACE: FaceCue = { atMs: 0, face: null, mouth: "smile" };

function readFace(faces: readonly FaceCue[], elapsedMs: number): FaceCue {
  return faces.findLast(({ atMs }) => elapsedMs >= atMs) ?? RESTING_FACE;
}

function toEnvelopeFrame(posture: Posture): EnvelopeFrame {
  return {
    center: { x: posture.envelopeX, y: posture.envelopeY },
    turn: posture.envelopeTurn,
    flip: posture.envelopeFlip,
    flapOpening: posture.flapOpening,
    sealBreak: posture.sealBreak,
    letterRise: posture.letterRise,
    glow: posture.glow,
    motionLines: posture.motionLines,
  };
}

function toPuppetFrame(
  posture: Posture,
  tailDrag: number,
  { face, mouth }: FaceCue,
  clockMs: number,
): PuppetFrame {
  const eyes = Math.min(getEyeOpenness(clockMs), posture.eyeOpenness);
  return {
    joints: toJoints(posture, tailDrag, clockMs),
    eyes: { left: eyes, right: eyes },
    gaze: {
      x: posture.gazeX * EYE_LOOK_RANGE,
      y: posture.gazeY * EYE_LOOK_RANGE,
    },
    mouth,
    brows: { lift: posture.browLift, tilt: posture.browTilt },
    face,
  };
}

function toJoints(
  posture: Posture,
  tailDrag: number,
  clockMs: number,
): Record<NusaJoint, JointMotion> {
  const joints = Object.fromEntries(
    NUSA_JOINTS.map((joint) => [joint, { ...STILL_JOINT }]),
  ) as Record<NusaJoint, JointMotion>;
  joints.body.offsetY = posture.bodyLift;
  joints.body.rotation = posture.bodyTurn;
  joints.head.rotation = posture.headTurn;
  joints.head.offsetX = posture.gazeX * HEAD_LOOK_SHIFT;
  joints.head.offsetY = posture.headDrop;
  joints.tail.rotation =
    wave(clockMs, TAIL_PERIOD_MS) * TAIL_SWAY_DEG + tailDrag;
  return joints;
}

const GRIP_INSET = 4;
// Telapak kanan menjepit surat di dekat sudut kanan atasnya.
const PULL_POINT = { x: FOLDED_LETTER_SIZE.width / 2 - 2, y: 44 };
const DEGREES_TO_RADIANS = Math.PI / 180;

function mixPoints(from: RigPoint, to: RigPoint, weight: number): RigPoint {
  return {
    x: from.x + (to.x - from.x) * weight,
    y: from.y + (to.y - from.y) * weight,
  };
}

// Titik pegang ikut berputar bersama amplop, jadi telapak tidak pernah lepas dari tepinya.
function getGripPoint(posture: Posture, side: ArmSide): RigPoint {
  const reach = ENVELOPE_SIZE.width / 2 - GRIP_INSET;
  const offsetX = side === "left" ? -reach : reach;
  const angle = posture.envelopeTurn * DEGREES_TO_RADIANS;
  return {
    x:
      posture.envelopeX +
      offsetX * Math.cos(angle) -
      posture.gripDrop * Math.sin(angle),
    y:
      posture.envelopeY +
      offsetX * Math.sin(angle) +
      posture.gripDrop * Math.cos(angle),
  };
}

function getPullPoint(posture: Posture): RigPoint {
  const letter = getFoldedLetterBox(
    { x: posture.envelopeX, y: posture.envelopeY },
    Math.max(posture.letterRise, 0),
  );
  return { x: posture.envelopeX + PULL_POINT.x, y: letter.y + PULL_POINT.y };
}

function getHandTarget(posture: Posture, side: ArmSide): RigPoint {
  const grip = getGripPoint(posture, side);
  if (side === "left") {
    const free = { x: posture.leftHandX, y: posture.leftHandY };
    return mixPoints(free, grip, posture.leftGrip);
  }
  const free = { x: posture.rightHandX, y: posture.rightHandY };
  const held = mixPoints(free, grip, posture.rightGrip);
  return mixPoints(held, getPullPoint(posture), posture.rightPull);
}

export type StageFraction = {
  left: number;
  top: number;
  width: number;
  height: number;
};

// Letak benda di panggung sebagai pecahan ukurannya, supaya elemen halaman bisa melanjutkan gerakan canvas.
function toStageFraction(box: RigBox): StageFraction {
  const { stage } = INVITATION_RIG;
  return {
    left: (box.x - stage.x) / stage.width,
    top: (box.y - stage.y) / stage.height,
    width: box.width / stage.width,
    height: box.height / stage.height,
  };
}

/** Letak amplop dan surat tepat saat surat lepas dari tangan Nusa. */
export function getHandoffPlacement(): {
  envelope: StageFraction;
  letter: StageFraction;
} {
  const posture = readPosture("reading", Number.POSITIVE_INFINITY);
  const center = { x: posture.envelopeX, y: posture.envelopeY };
  return {
    envelope: toStageFraction(getEnvelopeBox(center)),
    letter: toStageFraction(getFoldedLetterBox(center, posture.letterRise)),
  };
}
