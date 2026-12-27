import type { DuelOutcome } from "@/lib/game/duel";
import type { EyePair, PuppetFrame } from "@/lib/nusa-puppet";
import {
  NUSA_JOINTS,
  type NusaJoint,
  type NusaRig,
  type RigBox,
} from "@/lib/nusa-rig";
import { STILL_JOINT, type JointMotion } from "@/lib/nusa-skeleton";

// Pose Nusa bersendi untuk kartu bagikan hasil Adu Kosakata. Sudut mengikuti lib/nusa-puppet.ts:
// positif searah jarum jam, jadi tangan kiri gambar terangkat dengan sudut positif dan tangan kanan
// dengan sudut negatif. Dipakai untuk busana yang belum punya gambar pose dari ilustrator
// (lib/duel-share-art.ts).

export type DuelSharePose =
  "victory" | "knocked-down" | "hug-left" | "hug-right";

type Posture = Partial<Record<NusaJoint, Partial<JointMotion>>>;

type PoseSpec = {
  posture: Posture;
  eyes: EyePair;
  mouth: PuppetFrame["mouth"];
  brows: PuppetFrame["brows"];
  face: PuppetFrame["face"];
};

const HAPPY_CLOSED_EYES: EyePair = { left: 0, right: 0 };

const POSE_SPECS: Record<DuelSharePose, PoseSpec> = {
  // Berpose keren (busana tanpa gambar ilustrator): kedua tangan berkacak pinggang, badan sedikit
  // mendongak, senyum lebar dengan mata menyipit. Tangan tidak diangkat melewati bahu karena kepala
  // Nusa yang besar akan menutupinya.
  victory: {
    posture: {
      torso: { rotation: -3 },
      head: { rotation: -6 },
      "upper-arm-left": { rotation: 48 },
      "forearm-left": { rotation: -115 },
      "upper-arm-right": { rotation: -48 },
      "forearm-right": { rotation: 115 },
      "leg-right": { rotation: -8 },
      tail: { rotation: -10 },
    },
    eyes: { left: 0.62, right: 0.62 },
    mouth: "grin",
    brows: { lift: 2, tilt: -16 },
    face: null,
  },
  // Terlentang: badan rebah ke belakang, kaki terangkat terbuka, tangan terentang, mulut melongo.
  // Mata berputar dan bintang pusing digambar di atasnya (components/share/duel-scene-painter.ts).
  "knocked-down": {
    posture: {
      body: { rotation: 90 },
      head: { rotation: 8 },
      "upper-arm-left": { rotation: 70 },
      "forearm-left": { rotation: 25 },
      "upper-arm-right": { rotation: -55 },
      "forearm-right": { rotation: -30 },
      "leg-left": { rotation: -40 },
      "leg-right": { rotation: 25 },
      tail: { rotation: -70 },
    },
    eyes: { left: 1, right: 1 },
    mouth: "o",
    brows: { lift: 14, tilt: 16 },
    face: null,
  },
  // Merangkul: tangan kanan melingkar ke bahu teman di kanan, tangan kiri melambai, mata terpejam senang.
  "hug-left": {
    posture: {
      torso: { rotation: 5 },
      head: { rotation: 6 },
      "upper-arm-right": { rotation: -98 },
      "forearm-right": { rotation: 62 },
      "upper-arm-left": { rotation: 62 },
      "forearm-left": { rotation: 34 },
    },
    eyes: HAPPY_CLOSED_EYES,
    mouth: "grin",
    brows: null,
    face: null,
  },
  // Cerminan hug-left: tangan kiri ke bahu teman di kiri, tangan kanan melambai.
  "hug-right": {
    posture: {
      torso: { rotation: -5 },
      head: { rotation: -6 },
      "upper-arm-left": { rotation: 98 },
      "forearm-left": { rotation: -62 },
      "upper-arm-right": { rotation: -62 },
      "forearm-right": { rotation: -34 },
    },
    eyes: HAPPY_CLOSED_EYES,
    mouth: "grin",
    brows: null,
    face: null,
  },
};

export function getDuelSharePuppetFrame(pose: DuelSharePose): PuppetFrame {
  const { posture, eyes, mouth, brows, face } = POSE_SPECS[pose];
  const joints = Object.fromEntries(
    NUSA_JOINTS.map((joint) => [joint, { ...STILL_JOINT, ...posture[joint] }]),
  ) as Record<NusaJoint, JointMotion>;
  return { joints, eyes, gaze: { x: 0, y: 0 }, mouth, brows, face };
}

/** Satu maskot di adegan: busananya busana pemain, letak kaki dalam lebar panggung rig. */
export type SceneMascotPlan = {
  /** Siapa yang diwakili maskot ini, untuk papan nama di atas kepalanya. */
  role: "player" | "opponent";
  pose: DuelSharePose;
  /** Letak titik kaki dari kiri adegan, dalam satuan lebar panggung rig. */
  footX: number;
  /** Hanya tangan yang dirangkulkan, digambar lagi di atas maskot lain. */
  armOverlay?: boolean;
};

const HUG_GAP = 0.6;

/**
 * Maskot pemain berpose keren saat menang dan tersungkur saat kalah. Saat seri dua Nusa berbusana
 * pemain saling merangkul, seperti gambar rujukan ilustrator; Nusa kanan mewakili lawan.
 */
export function getDuelSceneMascotPlan(
  outcome: DuelOutcome,
): readonly SceneMascotPlan[] {
  if (outcome === "win") return [{ role: "player", pose: "victory", footX: 0 }];
  if (outcome === "lose") {
    return [{ role: "player", pose: "knocked-down", footX: 0 }];
  }
  return [
    { role: "opponent", pose: "hug-right", footX: HUG_GAP },
    { role: "player", pose: "hug-left", footX: 0 },
    { role: "opponent", pose: "hug-right", footX: HUG_GAP, armOverlay: true },
  ];
}

// Potongan tangan yang dirangkulkan ke bahu teman, per pose rangkulan.
const HUG_ARM_PART_IDS: Partial<Record<DuelSharePose, readonly string[]>> = {
  "hug-left": ["upper-arm-right", "forearm-right"],
  "hug-right": ["upper-arm-left", "forearm-left"],
};

/** Rig yang hanya memuat tangan rangkulan, untuk digambar di atas maskot teman. */
export function getArmOverlayRig(rig: NusaRig, pose: DuelSharePose): NusaRig {
  const partIds = HUG_ARM_PART_IDS[pose] ?? [];
  return {
    ...rig,
    parts: rig.parts.filter(({ id }) => partIds.includes(id)),
  };
}

// Panggung rig hanya cukup untuk Nusa berdiri; pose rebah dan rangkulan butuh ruang di sekelilingnya.
const STAGE_MARGIN = 0.75;

/** Panggung rig yang diperlebar ke segala arah, dengan titik kaki tetap di tempatnya. */
export function getExpandedStage(rig: NusaRig): RigBox {
  const { x, y, width, height } = rig.stage;
  const marginX = width * STAGE_MARGIN;
  const marginY = height * STAGE_MARGIN;
  return {
    x: x - marginX,
    y: y - marginY,
    width: width + marginX * 2,
    height: height + marginY * 2,
  };
}
