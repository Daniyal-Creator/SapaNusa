import type { NusaOutfit as LegacyNusaOutfit } from "@/components/nusa/rigs";
import { getEyeOpenness } from "@/lib/nusa-face";
import type { PuppetFrame } from "@/lib/nusa-puppet";
import {
  JAWA_RIG,
  NUSA_JOINTS,
  SUNDA_RIG,
  type NusaJoint,
  type NusaMouth,
  type NusaRig,
  type RigPoint,
} from "@/lib/nusa-rig";
import {
  applyAffine,
  STILL_JOINT,
  type Affine,
  type JointMotion,
} from "@/lib/nusa-skeleton";

export type PodiumRank = 1 | 2 | 3;
export type PodiumOutfit = "jawa" | "sunda";
export type TrophyHand = "left" | "right";

export type PodiumPuppetTiming = {
  /** Jam animasi terus berjalan (ms) untuk napas, kedip, ekor, dan ekspresi berkala. */
  clockMs: number;
  /** Waktu sejak interaksi klik/hover atau pendaratan awal; Infinity bila tidak sedang bersorak. */
  sinceBurstMs: number;
};

export type TrophyPlacement = {
  x: number;
  y: number;
  scale: number;
  rotationRad: number;
  /** Progres kilau diagonal 0–1 di badan piala; -1 saat jeda antar kilau. */
  glintProgress: number;
  /** Intensitas bintang kilau di bibir piala (0–1). */
  sparkleStrength: number;
};

/** Urutan dramatis pembukaan panggung: Peringkat 3 naik lebih dulu, lalu 2, lalu Juara 1. */
export const PODIUM_ENTRANCE_DELAY_MS: Record<PodiumRank, number> = {
  3: 120,
  2: 400,
  1: 720,
};

/** Nusa mulai jatuh saat balok podiumnya hampir berhenti, agar tidak tampak melayang di atas balok yang masih naik. */
export const PODIUM_NUSA_LAND_OFFSET_MS = 380;
/** Waktu dari Nusa mulai jatuh sampai kakinya menyentuh podium (48% dari animasi podium-nusa-land 720 ms). */
export const PODIUM_NUSA_TOUCHDOWN_MS = 345;
/** Saat Juara 1 menyentuh podium, sorot emas dan confetti meletup bersamaan. */
export const PODIUM_CHAMPION_BURST_DELAY_MS =
  PODIUM_ENTRANCE_DELAY_MS[1] +
  PODIUM_NUSA_LAND_OFFSET_MS +
  PODIUM_NUSA_TOUCHDOWN_MS;
export const PODIUM_LIST_BASE_DELAY_MS = 920;
export const PODIUM_ROW_STAGGER_MS = 45;
export const PODIUM_BURST_DURATION_MS = 1350;

/** Waktu tenang untuk prefers-reduced-motion: sikap piala rapi tanpa gerak berulang. */
export const SETTLED_PODIUM_TIMING: PodiumPuppetTiming = {
  clockMs: 0,
  sinceBurstMs: Number.POSITIVE_INFINITY,
};

// Mengikuti referensi ilustrasi: Juara 1 & 3 mengangkat piala di tangan kiri layar, Juara 2 di tangan kanan sambil melambai kiri.
export const TROPHY_HOLD_SIDE: Record<PodiumRank, TrophyHand> = {
  1: "left",
  2: "right",
  3: "left",
};

const FULL_TURN = Math.PI * 2;
// Sama dengan jangkauan lirikan Nusa di tempat lain agar bola mata tidak keluar dari kelopak.
const EYE_LOOK_RANGE_PX = 12;
const IDLE_LOOK_CYCLE_MS = 7200;
// Ketiga juara tidak melirik bersamaan.
const IDLE_LOOK_OFFSET_MS = 2300;
const DEGREES_TO_RADIANS = Math.PI / 180;
const JAWA_TO_SUNDA_SCALE = JAWA_RIG.stage.width / SUNDA_RIG.stage.width;

// Posisi telapak tangan pada pose diam dalam piksel rakitan masing-masing rig.
const PAW_ANCHORS: Record<PodiumOutfit, Record<TrophyHand, RigPoint>> = {
  sunda: {
    left: { x: 326, y: 850 },
    right: { x: 956, y: 850 },
  },
  jawa: {
    left: { x: 264, y: 682 },
    right: { x: 754, y: 682 },
  },
};

type Posture = Partial<Record<NusaJoint, Partial<JointMotion>>>;

type RankProfile = {
  posture: Posture;
  mouth: NusaMouth;
  closedEyes: boolean;
  tailPeriodMs: number;
  tailAmplitudeDeg: number;
  breathPeriodMs: number;
  breathAmplitudePx: number;
  blinkOffsetMs: number;
  flourishCycleMs: number;
  flourishDurationMs: number;
  trophyBaseTiltDeg: number;
  trophyScaleBoost: number;
  glintPeriodMs: number;
  glintOffsetMs: number;
};

const RANK_PROFILES: Record<PodiumRank, RankProfile> = {
  // Juara 1: mengangkat piala emas tinggi di kiri layar, kepalan semangat di kanan, mata berbinar.
  1: {
    posture: {
      head: { rotation: -3 },
      "upper-arm-left": { rotation: 58 },
      "forearm-left": { rotation: 24 },
      "upper-arm-right": { rotation: -46 },
      "forearm-right": { rotation: -26 },
    },
    mouth: "grin",
    closedEyes: false,
    tailPeriodMs: 1450,
    tailAmplitudeDeg: 9,
    breathPeriodMs: 2800,
    breathAmplitudePx: 5,
    blinkOffsetMs: 300,
    flourishCycleMs: 4600,
    flourishDurationMs: 1300,
    trophyBaseTiltDeg: -10,
    trophyScaleBoost: 1.2,
    glintPeriodMs: 2800,
    glintOffsetMs: 0,
  },
  // Juara 2: melambai ceria dengan tangan kiri layar sambil memeluk piala perak #2 di tangan kanan.
  2: {
    posture: {
      head: { rotation: 4 },
      "upper-arm-left": { rotation: 56 },
      "forearm-left": { rotation: 28 },
      "upper-arm-right": { rotation: -36 },
      "forearm-right": { rotation: -34 },
    },
    mouth: "grin",
    closedEyes: false,
    tailPeriodMs: 1750,
    tailAmplitudeDeg: 7.5,
    breathPeriodMs: 3100,
    breathAmplitudePx: 4.5,
    blinkOffsetMs: 1450,
    flourishCycleMs: 5300,
    flourishDurationMs: 1450,
    trophyBaseTiltDeg: 9,
    trophyScaleBoost: 1.1,
    glintPeriodMs: 3400,
    glintOffsetMs: 950,
  },
  // Juara 3: mata terpejam senang (^ ^), mengangkat piala perunggu bintang di kiri & kepalan semangat di kanan.
  3: {
    posture: {
      head: { rotation: -4 },
      "upper-arm-left": { rotation: 46 },
      "forearm-left": { rotation: 24 },
      "upper-arm-right": { rotation: -50 },
      "forearm-right": { rotation: -28 },
    },
    mouth: "grin",
    closedEyes: true,
    tailPeriodMs: 1600,
    tailAmplitudeDeg: 8.5,
    breathPeriodMs: 2950,
    breathAmplitudePx: 4.5,
    blinkOffsetMs: 2300,
    flourishCycleMs: 6100,
    flourishDurationMs: 1350,
    trophyBaseTiltDeg: -8,
    trophyScaleBoost: 1.05,
    glintPeriodMs: 3800,
    glintOffsetMs: 1800,
  },
};

export function toPodiumOutfit(outfit: LegacyNusaOutfit): PodiumOutfit {
  return outfit === "jv" ? "jawa" : "sunda";
}

export function getPodiumRig(outfit: PodiumOutfit): NusaRig {
  return outfit === "jawa" ? JAWA_RIG : SUNDA_RIG;
}

export function getPodiumRowDelayMs(rowIndex: number): number {
  return (
    PODIUM_LIST_BASE_DELAY_MS + Math.max(0, rowIndex) * PODIUM_ROW_STAGGER_MS
  );
}

/** Hitung satu frame rig Nusa pemegang piala yang hidup: napas, ekor, kedip, ekspresi berkala, dan sorak klik. */
export function getPodiumPuppetFrame(
  rank: PodiumRank,
  timing: PodiumPuppetTiming,
): PuppetFrame {
  const profile = RANK_PROFILES[rank];
  const joints = createBaseJoints(profile.posture);
  const { clockMs, sinceBurstMs } = timing;
  const isSettled = clockMs === 0 && !Number.isFinite(sinceBurstMs);

  if (!isSettled) {
    applyIdleLife(joints, rank, profile, clockMs);
    applyPeriodicFlourish(joints, rank, profile, clockMs);
    applyInteractiveBurst(joints, rank, sinceBurstMs);
  }

  const isBursting =
    sinceBurstMs >= 0 && sinceBurstMs < PODIUM_BURST_DURATION_MS;
  const burstProgress = isBursting
    ? sinceBurstMs / PODIUM_BURST_DURATION_MS
    : 1;
  const eyes = resolveEyes(rank, profile, clockMs, burstProgress, isSettled);

  return {
    joints,
    eyes,
    gaze: resolveGaze(rank, clockMs, isBursting, isSettled),
    mouth: profile.mouth,
    brows: rank === 1 ? { lift: isBursting ? 12 : 6, tilt: 0 } : null,
    face: null,
  };
}

/** Hitung posisi piala di koordinat canvas mengikuti telapak tangan Nusa sambil tetap tegak bergoyang alami. */
export function getTrophyPlacement(
  rank: PodiumRank,
  outfit: PodiumOutfit,
  stage: Affine,
  joints: Record<NusaJoint, Affine>,
  timing: PodiumPuppetTiming,
): TrophyPlacement {
  const profile = RANK_PROFILES[rank];
  const hand = TROPHY_HOLD_SIDE[rank];
  const jointName: NusaJoint =
    hand === "left" ? "forearm-left" : "forearm-right";
  const paw = PAW_ANCHORS[outfit][hand];
  const worldPaw = applyAffine(joints[jointName], paw.x, paw.y);
  const canvasPaw = applyAffine(stage, worldPaw.x, worldPaw.y);

  const rigScale = outfit === "jawa" ? JAWA_TO_SUNDA_SCALE : 1;
  const stageScale = stage[0];
  const scale = stageScale * rigScale * profile.trophyScaleBoost;

  const isSettled =
    timing.clockMs === 0 && !Number.isFinite(timing.sinceBurstMs);
  const swayDeg = isSettled
    ? 0
    : Math.sin((timing.clockMs / 1800) * FULL_TURN + rank) * 3.5;
  const isBursting =
    timing.sinceBurstMs >= 0 && timing.sinceBurstMs < PODIUM_BURST_DURATION_MS;
  const burstTiltDeg = isBursting
    ? Math.sin(
        (timing.sinceBurstMs / PODIUM_BURST_DURATION_MS) * FULL_TURN * 2,
      ) * (hand === "left" ? -7 : 7)
    : 0;

  const glintCycle =
    (timing.clockMs + profile.glintOffsetMs) % profile.glintPeriodMs;
  const glintDurationMs = 780;
  const glintProgress =
    isSettled || glintCycle > glintDurationMs
      ? -1
      : glintCycle / glintDurationMs;

  const sparkleStrength = isSettled
    ? rank === 1
      ? 0.65
      : 0
    : isBursting
      ? 1
      : rank === 1
        ? 0.45 + 0.55 * Math.abs(Math.sin((timing.clockMs / 1600) * FULL_TURN))
        : glintProgress >= 0
          ? Math.sin(glintProgress * Math.PI)
          : 0;

  return {
    x: canvasPaw.x,
    y: canvasPaw.y,
    scale,
    rotationRad:
      (profile.trophyBaseTiltDeg + swayDeg + burstTiltDeg) * DEGREES_TO_RADIANS,
    glintProgress,
    sparkleStrength,
  };
}

function createBaseJoints(posture: Posture): Record<NusaJoint, JointMotion> {
  const joints = {} as Record<NusaJoint, JointMotion>;
  for (const joint of NUSA_JOINTS) {
    const pose = posture[joint];
    joints[joint] = {
      rotation: pose?.rotation ?? STILL_JOINT.rotation,
      offsetX: pose?.offsetX ?? STILL_JOINT.offsetX,
      offsetY: pose?.offsetY ?? STILL_JOINT.offsetY,
    };
  }
  return joints;
}

/** Sikap diam yang hidup: napas, ayunan berat badan kiri-kanan, ekor, dan kepala yang ikut melirik. */
function applyIdleLife(
  joints: Record<NusaJoint, JointMotion>,
  rank: PodiumRank,
  profile: RankProfile,
  clockMs: number,
) {
  const breath = Math.sin((clockMs / profile.breathPeriodMs) * FULL_TURN);
  joints.torso.offsetY += breath * profile.breathAmplitudePx;
  joints.head.offsetY += breath * (profile.breathAmplitudePx * 0.6);
  joints.tail.rotation +=
    Math.sin((clockMs / profile.tailPeriodMs) * FULL_TURN) *
    profile.tailAmplitudeDeg;
  // Ayunan halus di lengan agar siluet piala ikut bernapas.
  joints["upper-arm-left"].rotation += breath * 2.4;
  joints["upper-arm-right"].rotation -= breath * 2.4;

  // Berat badan berpindah pelan dari kaki ke kaki; badan atas sedikit mengimbangi agar tidak kaku.
  const sway = Math.sin(
    (clockMs / (profile.breathPeriodMs * 1.3)) * FULL_TURN + rank,
  );
  joints.body.rotation += sway * 2.2;
  joints.body.offsetX += sway * 4;
  joints.torso.rotation -= sway * 1.2;
  joints["leg-left"].rotation -= sway * 2.5;
  joints["leg-right"].rotation -= sway * 2.5;

  const look = getIdleLook(rank, clockMs);
  joints.head.rotation += look.x * 6 + look.y * 2;
}

/** Arah lirikan diam (−1 sampai 1): menatap penonton, mengagumi pialanya, lalu melirik ke sisi lain. */
function getIdleLook(rank: PodiumRank, clockMs: number): RigPoint {
  const trophySide = TROPHY_HOLD_SIDE[rank] === "left" ? -1 : 1;
  const localMs = (clockMs + rank * IDLE_LOOK_OFFSET_MS) % IDLE_LOOK_CYCLE_MS;
  const stops = [
    { atMs: 0, x: 0, y: 0 },
    { atMs: 1400, x: 0, y: 0 },
    { atMs: 1800, x: trophySide * 0.85, y: -0.55 },
    { atMs: 3000, x: trophySide * 0.85, y: -0.55 },
    { atMs: 3400, x: 0, y: 0 },
    { atMs: 4600, x: 0, y: 0 },
    { atMs: 5000, x: -trophySide * 0.6, y: 0.1 },
    { atMs: 5800, x: -trophySide * 0.6, y: 0.1 },
    { atMs: IDLE_LOOK_CYCLE_MS, x: 0, y: 0 },
  ];
  const nextIndex = stops.findIndex(({ atMs }) => atMs > localMs);
  const to = stops[nextIndex];
  const from = stops[nextIndex - 1];
  const progress = easeInOut((localMs - from.atMs) / (to.atMs - from.atMs));
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
  };
}

function easeInOut(progress: number): number {
  return progress < 0.5
    ? 2 * progress * progress
    : 1 - (-2 * progress + 2) ** 2 / 2;
}

/** Ekspresi berkala bergantian dua gaya per peringkat agar tidak terasa berulang. */
function applyPeriodicFlourish(
  joints: Record<NusaJoint, JointMotion>,
  rank: PodiumRank,
  profile: RankProfile,
  clockMs: number,
) {
  const cycleIndex = Math.floor(clockMs / profile.flourishCycleMs);
  const localMs = clockMs % profile.flourishCycleMs;
  if (localMs >= profile.flourishDurationMs) return;
  const progress = localMs / profile.flourishDurationMs;
  const isAlternate = cycleIndex % 2 === 1;
  FLOURISHES[rank][isAlternate ? 1 : 0](joints, progress);
}

type Flourish = (
  joints: Record<NusaJoint, JointMotion>,
  progress: number,
) => void;

/** Ancang-ancang menekuk sebentar lalu melompat, agar lompatan terasa bertenaga. */
function hopOffset(progress: number, heightPx: number): number {
  const crouch = progress < 0.18 ? Math.sin((progress / 0.18) * Math.PI) : 0;
  const airborne =
    progress >= 0.18
      ? Math.abs(Math.sin(((progress - 0.18) / 0.82) * Math.PI * 2))
      : 0;
  return crouch * 6 - airborne * heightPx;
}

const FLOURISHES: Record<PodiumRank, readonly [Flourish, Flourish]> = {
  1: [
    // Lompatan bangga sambil mengangkat piala emas lebih tinggi.
    (joints, progress) => {
      const envelope = Math.sin(progress * Math.PI);
      joints.body.offsetY += hopOffset(progress, 18 * envelope);
      joints["upper-arm-left"].rotation += envelope * 10;
      joints["forearm-left"].rotation +=
        Math.sin(progress * FULL_TURN * 2) * 8 * envelope;
      joints["upper-arm-right"].rotation -= envelope * 10;
      joints.tail.rotation += Math.sin(progress * FULL_TURN * 3) * 7 * envelope;
    },
    // Memamerkan piala ke kanan-kiri penonton sambil badan ikut condong.
    (joints, progress) => {
      const envelope = Math.sin(progress * Math.PI);
      const showOff = Math.sin(progress * FULL_TURN * 1.5);
      joints["upper-arm-left"].rotation += envelope * 16;
      joints["forearm-left"].rotation += showOff * 12 * envelope;
      joints.body.rotation += showOff * 4 * envelope;
      joints.head.rotation -= showOff * 6 * envelope;
      joints.tail.rotation += Math.sin(progress * FULL_TURN * 4) * 9 * envelope;
    },
  ],
  2: [
    // Lambaian ramah dengan tangan kiri layar + miring kepala ceria.
    (joints, progress) => {
      const envelope = Math.sin(progress * Math.PI);
      const wave = Math.sin(progress * FULL_TURN * 3);
      joints["forearm-left"].rotation += wave * 18 * envelope;
      joints["upper-arm-left"].rotation += envelope * 8;
      joints.head.rotation += Math.sin(progress * FULL_TURN) * 5 * envelope;
      joints.body.offsetY -= Math.abs(Math.sin(progress * Math.PI)) * 8;
    },
    // Mengangkat piala perak ke dekat wajah lalu mengangguk puas.
    (joints, progress) => {
      const envelope = Math.sin(progress * Math.PI);
      const nod = Math.sin(progress * FULL_TURN * 2);
      joints["upper-arm-right"].rotation -= envelope * 14;
      joints["forearm-right"].rotation -= envelope * 16;
      joints.head.rotation += envelope * 7 + nod * 3 * envelope;
      joints.head.offsetY += Math.max(nod, 0) * 4 * envelope;
      joints.tail.rotation += Math.sin(progress * FULL_TURN * 3) * 8 * envelope;
    },
  ],
  3: [
    // Kepalan semangat kanan memompa dua kali + pantulan gembira.
    (joints, progress) => {
      const envelope = Math.sin(progress * Math.PI);
      const pump = Math.abs(Math.sin(progress * Math.PI * 2));
      joints.body.offsetY += hopOffset(progress, 14 * envelope);
      joints["upper-arm-right"].rotation -= pump * 14;
      joints["forearm-right"].rotation -= pump * 12;
      joints["upper-arm-left"].rotation += pump * 7;
    },
    // Joget kecil kiri-kanan sambil ekor bergoyang cepat.
    (joints, progress) => {
      const envelope = Math.sin(progress * Math.PI);
      const step = Math.sin(progress * FULL_TURN * 2);
      joints.body.rotation += step * 6 * envelope;
      joints.body.offsetX += step * 8 * envelope;
      joints.body.offsetY -= Math.abs(step) * 6 * envelope;
      joints.head.rotation -= step * 5 * envelope;
      joints["upper-arm-right"].rotation -= Math.abs(step) * 10 * envelope;
      joints.tail.rotation +=
        Math.sin(progress * FULL_TURN * 5) * 12 * envelope;
    },
  ],
};

function applyInteractiveBurst(
  joints: Record<NusaJoint, JointMotion>,
  rank: PodiumRank,
  sinceBurstMs: number,
) {
  if (sinceBurstMs < 0 || sinceBurstMs >= PODIUM_BURST_DURATION_MS) return;
  const progress = sinceBurstMs / PODIUM_BURST_DURATION_MS;
  const envelope = Math.sin(progress * Math.PI);
  const doubleHop = Math.abs(Math.sin(progress * Math.PI * 2));

  joints.body.offsetY -= doubleHop * (rank === 1 ? 30 : 24) * envelope;
  joints.head.rotation += Math.sin(progress * FULL_TURN * 2) * 6 * envelope;
  joints.tail.rotation += Math.sin(progress * FULL_TURN * 4) * 12 * envelope;

  if (rank === 2) {
    joints["upper-arm-left"].rotation += envelope * 12;
    joints["forearm-left"].rotation +=
      Math.sin(progress * FULL_TURN * 4) * 20 * envelope;
    joints["upper-arm-right"].rotation -= doubleHop * 12;
  } else {
    joints["upper-arm-left"].rotation += doubleHop * 14;
    joints["forearm-left"].rotation +=
      Math.sin(progress * FULL_TURN * 2) * 10 * envelope;
    joints["upper-arm-right"].rotation -= doubleHop * 16;
    joints["forearm-right"].rotation -= doubleHop * 10;
  }
}

function resolveGaze(
  rank: PodiumRank,
  clockMs: number,
  isBursting: boolean,
  isSettled: boolean,
): RigPoint {
  if (isBursting) return { x: 0, y: -4 };
  if (isSettled) return { x: 0, y: 0 };
  const look = getIdleLook(rank, clockMs);
  return { x: look.x * EYE_LOOK_RANGE_PX, y: look.y * EYE_LOOK_RANGE_PX };
}

function resolveEyes(
  rank: PodiumRank,
  profile: RankProfile,
  clockMs: number,
  burstProgress: number,
  isSettled: boolean,
): PuppetFrame["eyes"] {
  if (profile.closedEyes) {
    return { left: 0, right: 0 };
  }
  // Saat bersorak (klik/mendarat), Juara 1 & 2 memejamkan mata bahagia sesaat di puncak lompatan.
  if (burstProgress > 0.12 && burstProgress < 0.65) {
    return { left: 0, right: 0 };
  }
  if (isSettled) {
    return { left: 1, right: 1 };
  }
  // Juara 1 juga menyipit bahagia singkat di puncak ekspresi berkalanya.
  if (rank === 1) {
    const localMs = clockMs % profile.flourishCycleMs;
    if (localMs > 240 && localMs < 620) {
      return { left: 0, right: 0 };
    }
  }
  const openness = getEyeOpenness(clockMs + profile.blinkOffsetMs);
  return { left: openness, right: openness };
}
