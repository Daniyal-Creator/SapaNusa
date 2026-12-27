import {
  JAWA_RIG,
  rigPart,
  type NusaRig,
  type RigBox,
  type RigPart,
  type RigPoint,
} from "@/lib/nusa-rig";

// Nusa Jawa khusus adegan undangan. Lengan rig biasa terdiri dari potongan kaku yang terlihat putus
// saat ditekuk, jadi di sini lengan bajunya digambar sebagai satu bentuk lentur (lihat
// sleeve-painter) dan hanya telapaknya yang berupa gambar.

/** Gambar diam yang dipakai bila potongan Nusa gagal dimuat. */
export const INVITATION_OUTFIT = "jawa";

export type ArmSide = "left" | "right";

const isArmPart = ({ joint }: RigPart) =>
  joint.startsWith("upper-arm") || joint.startsWith("forearm");

// Wajah senang dan bingung dari busana Jawa Tengah, diskalakan ke letak mata rig ini.
const EXPRESSION_FACES: readonly RigPart[] = [
  rigPart("face-happy", "head", [228, 226, 584, 103], {
    kind: "face",
    face: "happy",
  }),
  rigPart("face-happy-mouth", "head", [410, 387, 225, 86], {
    kind: "face-mouth",
    face: "happy",
  }),
  rigPart("face-confused", "head", [312, 188, 416, 184], {
    kind: "face",
    face: "confused",
  }),
  rigPart("face-confused-mouth", "head", [478, 407, 81, 25], {
    kind: "face-mouth",
    face: "confused",
  }),
];

export const INVITATION_RIG: NusaRig = {
  ...JAWA_RIG,
  folder: "/nusa/undangan/maskot",
  parts: [
    ...JAWA_RIG.parts.filter((part) => !isArmPart(part)),
    ...EXPRESSION_FACES,
  ],
};

/** Warna kain lengan baju dan garis terangnya. */
export type SleeveColors = { fill: string; light: string };

export type HandArt = {
  id: string;
  box: RigBox;
  wrist: RigPoint;
  palm: RigPoint;
};

export const HANDS: Record<ArmSide, HandArt> = {
  left: {
    id: "hand-left",
    box: { x: 223, y: 578, width: 161, height: 153 },
    wrist: { x: 336, y: 638 },
    palm: { x: 283, y: 663 },
  },
  right: {
    id: "hand-right",
    box: { x: 638, y: 579, width: 161, height: 152 },
    wrist: { x: 686, y: 639 },
    palm: { x: 739, y: 664 },
  },
};

export const SHOULDERS: Record<ArmSide, RigPoint> = {
  left: { x: 428, y: 556 },
  right: { x: 596, y: 556 },
};
