// Nusa berbaju pangsi dan iket Sunda, dirakit dari 19 potongan gambar (public/nusa/sunda-rig/).
// Semua koordinat dalam piksel gambar rakitan 1280 × 1280: potongan asli 2048² diperkecil 0,625×
// supaya tetap tajam di layar retina tanpa memberatkan unduhan.

export type RigPoint = { x: number; y: number };
export type RigBox = { x: number; y: number; width: number; height: number };

export const NUSA_JOINTS = [
  "body",
  "tail",
  "leg-left",
  "leg-right",
  "torso",
  "upper-arm-left",
  "forearm-left",
  "upper-arm-right",
  "forearm-right",
  "head",
] as const;
export type NusaJoint = (typeof NUSA_JOINTS)[number];

export const NUSA_MOUTHS = ["smile", "talk", "o", "grin"] as const;
export type NusaMouth = (typeof NUSA_MOUTHS)[number];

export type NusaSide = "left" | "right";

type JointDefinition = { parent: NusaJoint | null; pivot: RigPoint };

// Urutan NUSA_JOINTS menaruh induk sebelum anaknya, jadi transformasi bisa dihitung satu putaran.
// Titik putar bahu, siku, dan pangkal kaki berada di bagian yang bertumpuk sehingga sambungannya
// tertutup part tetangga saat diputar.
export const RIG_JOINTS: Record<NusaJoint, JointDefinition> = {
  body: { parent: null, pivot: { x: 644, y: 1231 } },
  tail: { parent: "body", pivot: { x: 788, y: 1063 } },
  "leg-left": { parent: "body", pivot: { x: 528, y: 1016 } },
  "leg-right": { parent: "body", pivot: { x: 753, y: 1016 } },
  torso: { parent: "body", pivot: { x: 644, y: 1031 } },
  "upper-arm-left": { parent: "torso", pivot: { x: 530, y: 700 } },
  "forearm-left": { parent: "upper-arm-left", pivot: { x: 447, y: 781 } },
  "upper-arm-right": { parent: "torso", pivot: { x: 758, y: 700 } },
  "forearm-right": { parent: "upper-arm-right", pivot: { x: 834, y: 781 } },
  head: { parent: "torso", pivot: { x: 644, y: 625 } },
};

type PartFeature =
  | { kind: "plain" }
  | { kind: "eye"; side: NusaSide }
  | { kind: "brow"; side: NusaSide }
  | { kind: "mouth"; mouth: NusaMouth };

export type RigPart = {
  id: string;
  joint: NusaJoint;
  box: RigBox;
  feature: PartFeature;
};

const PLAIN: PartFeature = { kind: "plain" };

function part(
  id: string,
  joint: NusaJoint,
  [x, y, width, height]: readonly [number, number, number, number],
  feature: PartFeature = PLAIN,
): RigPart {
  return { id, joint, box: { x, y, width, height }, feature };
}

/** Urutan gambar dari belakang ke depan, sesuai panduan layer dari desainer. */
export const RIG_PARTS: readonly RigPart[] = [
  part("tail", "tail", [742, 818, 373, 331]),
  part("leg-left", "leg-left", [391, 988, 242, 246]),
  part("leg-right", "leg-right", [649, 988, 244, 246]),
  part("forearm-left", "forearm-left", [274, 721, 200, 191]),
  part("forearm-right", "forearm-right", [816, 721, 208, 194]),
  part("upper-arm-left", "upper-arm-left", [400, 661, 140, 178]),
  part("upper-arm-right", "upper-arm-right", [748, 660, 139, 187]),
  part("neck", "torso", [546, 583, 197, 131]),
  part("torso", "torso", [430, 631, 431, 433]),
  part("head", "head", [327, 206, 657, 446]),
  part("iket", "head", [365, 40, 569, 298]),
  part("eye-left", "head", [398, 295, 156, 175], { kind: "eye", side: "left" }),
  part("eye-right", "head", [752, 295, 153, 176], {
    kind: "eye",
    side: "right",
  }),
  part("brow-left", "head", [415, 272, 115, 42], {
    kind: "brow",
    side: "left",
  }),
  part("brow-right", "head", [768, 272, 113, 42], {
    kind: "brow",
    side: "right",
  }),
  part("mouth-smile", "head", [503, 488, 296, 61], {
    kind: "mouth",
    mouth: "smile",
  }),
  part("mouth-talk", "head", [548, 491, 204, 78], {
    kind: "mouth",
    mouth: "talk",
  }),
  part("mouth-o", "head", [607, 483, 83, 84], { kind: "mouth", mouth: "o" }),
  part("mouth-grin", "head", [505, 483, 294, 102], {
    kind: "mouth",
    mouth: "grin",
  }),
];

/** Bingkai panggung: cukup lega untuk tangan terangkat, lompatan, dan ayunan ekor. */
export const RIG_STAGE: RigBox = { x: 200, y: 0, width: 960, height: 1260 };

export function getRigPartSrc(partId: string): string {
  return `/nusa/sunda-rig/${partId}.webp`;
}

/** Gambar diam Nusa utuh, tampil selama potongan gambarnya dimuat. */
export const RIG_STILL_SRC = "/nusa/sunda-rig/still.webp";
