import {
  HANDS,
  INVITATION_RIG,
  type ArmSide,
  type HandArt,
  type SleeveColors,
} from "@/lib/invitation-scene/mascot";
import type { LanguageCode } from "@/lib/languages";
import {
  getRigPartSrc,
  NUSA_JOINTS,
  SUNDA_RIG,
  type NusaJoint,
  type NusaRig,
  type RigBox,
  type RigPoint,
} from "@/lib/nusa-rig";

// Nusa pada layar menyimpan memakai busana bahasa yang sedang dipelajari. Kedua busana dipasang di
// piksel rakitan yang sama, jadi satu naskah gerak berlaku untuk keduanya.

/** Lebih lebar dari panggung Nusa biasa, supaya peti, mikrofon, dan tanda tanya tidak terpotong. */
export const SAVING_STAGE: RigBox = { x: 74, y: -30, width: 860, height: 1050 };

export type SavingMascot = {
  rig: NusaRig;
  hands: Record<ArmSide, HandArt>;
  sleeve: SleeveColors;
};

// Gambar Sunda dirakit di kanvas 1280, sedangkan naskah gerak memakai kanvas 1024 milik Jawa.
const SUNDA_SCALE = 0.8;

const scalePoint = ({ x, y }: RigPoint): RigPoint => ({
  x: x * SUNDA_SCALE,
  y: y * SUNDA_SCALE,
});

const scaleBox = (box: RigBox): RigBox => ({
  ...scalePoint(box),
  width: box.width * SUNDA_SCALE,
  height: box.height * SUNDA_SCALE,
});

// Lengan kaku diganti lengan lentur dari sleeve-painter.
const isArmJoint = (joint: NusaJoint) =>
  joint.startsWith("upper-arm") || joint.startsWith("forearm");

const SUNDA_SAVING_RIG: NusaRig = {
  folder: SUNDA_RIG.folder,
  stage: SAVING_STAGE,
  pivots: Object.fromEntries(
    NUSA_JOINTS.map((joint) => [joint, scalePoint(SUNDA_RIG.pivots[joint])]),
  ) as Record<NusaJoint, RigPoint>,
  parts: SUNDA_RIG.parts
    .filter(({ joint }) => !isArmJoint(joint))
    .map((part) => ({ ...part, box: scaleBox(part.box) })),
};

const SAVING_MASCOTS: Record<LanguageCode, SavingMascot> = {
  jv: {
    rig: { ...INVITATION_RIG, stage: SAVING_STAGE },
    hands: HANDS,
    sleeve: { fill: "#3f2a23", light: "#4d362d" },
  },
  su: {
    rig: SUNDA_SAVING_RIG,
    hands: {
      left: {
        id: "hand-left",
        box: scaleBox({ x: 274, y: 721, width: 200, height: 191 }),
        wrist: { x: 332, y: 636 },
        palm: { x: 279, y: 661 },
      },
      right: {
        id: "hand-right",
        box: scaleBox({ x: 816, y: 721, width: 208, height: 194 }),
        wrist: { x: 700, y: 636 },
        palm: { x: 757, y: 663 },
      },
    },
    // Lengan baju putih, sama dengan potongan rig Sunda (pangsi putih).
    sleeve: { fill: "#e9e6df", light: "#fbfaf6" },
  },
};

export function getSavingMascot(languageCode: LanguageCode): SavingMascot {
  return SAVING_MASCOTS[languageCode];
}

/** Saat duduk di balik meja, kaki Nusa tidak digambar. */
export function getSceneRig({ rig }: SavingMascot, isSeated: boolean): NusaRig {
  if (!isSeated) return rig;
  return {
    ...rig,
    parts: rig.parts.filter(({ joint }) => !joint.startsWith("leg")),
  };
}

export function listMascotSources({ rig, hands }: SavingMascot): string[] {
  const partIds = [...rig.parts, ...Object.values(hands)].map(({ id }) => id);
  return partIds.map((id) => getRigPartSrc(rig, id));
}
