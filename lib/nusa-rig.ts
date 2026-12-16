// Nusa dirakit dari potongan gambar yang ditumpuk; tiap potongan ikut satu sendi. Rig memuat letak
// potongan dan titik putar sendi dalam piksel gambar rakitannya, jadi busana lain cukup memakai
// data rig yang berbeda.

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

/** Wajah ekspresi yang digambar utuh (mata, alis, mulut, dan efek kecil) sebagai pengganti wajah netral. */
export const NUSA_FACES = [
  "happy",
  "sad",
  "bored",
  "surprised",
  "confused",
] as const;
export type NusaFace = (typeof NUSA_FACES)[number];

// Urutan NUSA_JOINTS menaruh induk sebelum anaknya, jadi transformasi bisa dihitung satu putaran.
export const JOINT_PARENTS: Record<NusaJoint, NusaJoint | null> = {
  body: null,
  tail: "body",
  "leg-left": "body",
  "leg-right": "body",
  torso: "body",
  "upper-arm-left": "torso",
  "forearm-left": "upper-arm-left",
  "upper-arm-right": "torso",
  "forearm-right": "upper-arm-right",
  head: "torso",
};

type PartFeature =
  | { kind: "plain" }
  /**
   * Mata melek. Saat terpejam digambar sebagai garis lengkung (lash) atau digantikan potongan
   * mata terpejam milik rig itu (part).
   */
  | { kind: "eye"; side: NusaSide; closed?: "lash" | "part" }
  /** Mata terpejam senang (^), hanya tampil saat mata di sisi itu terpejam. */
  | { kind: "closed-eye"; side: NusaSide }
  | { kind: "brow"; side: NusaSide }
  /** Salah satu dari beberapa bentuk mulut; hanya yang aktif yang digambar. */
  | { kind: "mouth"; mouth: NusaMouth }
  /** Satu-satunya gambar mulut, direnggangkan naik-turun saat Nusa berbicara. */
  | { kind: "single-mouth" }
  /** Mata, alis, dan efek wajah ekspresi; tampil menggantikan wajah netral. */
  | { kind: "face"; face: NusaFace }
  /** Mulut wajah ekspresi, direnggangkan seperti mulut tunggal saat Nusa berbicara. */
  | { kind: "face-mouth"; face: NusaFace }
  /** Alis dan air mata bawaan gambar busana; disembunyikan saat wajah ekspresi tampil. */
  | { kind: "face-detail" };

export type RigPart = {
  id: string;
  joint: NusaJoint;
  box: RigBox;
  feature: PartFeature;
};

export type NusaRig = {
  /** Folder gambar potongan di public/. */
  folder: string;
  /** Bingkai panggung: cukup lega untuk tangan terangkat, lompatan, dan ayunan ekor. */
  stage: RigBox;
  /** Titik putar tiap sendi, di bagian yang bertumpuk supaya sambungannya tertutup saat diputar. */
  pivots: Record<NusaJoint, RigPoint>;
  /** Urutan gambar dari belakang ke depan, sesuai panduan layer dari desainer. */
  parts: readonly RigPart[];
};

const PLAIN: PartFeature = { kind: "plain" };
export const SINGLE_MOUTH: PartFeature = { kind: "single-mouth" };

export function rigPart(
  id: string,
  joint: NusaJoint,
  [x, y, width, height]: readonly [number, number, number, number],
  feature: PartFeature = PLAIN,
): RigPart {
  return { id, joint, box: { x, y, width, height }, feature };
}

const part = rigPart;

// Nusa berbaju pangsi dan iket Sunda dari 19 potongan, dalam piksel rakitan 1280 × 1280: potongan
// asli 2048² diperkecil 0,625× supaya tetap tajam di layar retina tanpa memberatkan unduhan.
const SUNDA_PARTS: readonly RigPart[] = [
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
  // Wajah kaget dan bingung dari paket wajah bersama, diskalakan ke mata Nusa Sunda.
  part("face-surprised", "head", [390, 255, 526, 218], {
    kind: "face",
    face: "surprised",
  }),
  part("face-surprised-mouth", "head", [608, 479, 87, 90], {
    kind: "face-mouth",
    face: "surprised",
  }),
  part("face-confused", "head", [395, 236, 516, 228], {
    kind: "face",
    face: "confused",
  }),
  part("face-confused-mouth", "head", [601, 508, 101, 31], {
    kind: "face-mouth",
    face: "confused",
  }),
];

export const SUNDA_RIG: NusaRig = {
  folder: "/nusa/sunda-rig",
  stage: { x: 200, y: 0, width: 960, height: 1260 },
  pivots: {
    body: { x: 644, y: 1231 },
    tail: { x: 788, y: 1063 },
    "leg-left": { x: 528, y: 1016 },
    "leg-right": { x: 753, y: 1016 },
    torso: { x: 644, y: 1031 },
    "upper-arm-left": { x: 530, y: 700 },
    "forearm-left": { x: 447, y: 781 },
    "upper-arm-right": { x: 758, y: 700 },
    "forearm-right": { x: 834, y: 781 },
    head: { x: 644, y: 625 },
  },
  parts: SUNDA_PARTS,
};

export function getRigPartSrc(rig: NusaRig, partId: string): string {
  return `${rig.folder}/${partId}.webp`;
}

const eyeFeature = (side: NusaSide) => ({ kind: "eye", side }) as const;
const browFeature = (side: NusaSide) => ({ kind: "brow", side }) as const;
const mouthFeature = (shape: NusaMouth) =>
  ({ kind: "mouth", mouth: shape }) as const;

// Nusa berbeskap dan blangkon Jawa dari 20 lapisan 2048², dalam piksel rakitan 1024 × 1024
// (diperkecil 0,5× oleh scripts/build-nusa-jawa-rig.mts): tetap tajam di hero layar retina dengan
// unduhan lebih ringan dari rig Sunda. Mata satu lapisan (putih, iris, kilau), jadi kedipnya garis lengkung.
const JAWA_PARTS: readonly RigPart[] = [
  part("tail", "tail", [598, 661, 276, 261]),
  part("leg-left", "leg-left", [312, 865, 161, 126]),
  part("leg-right", "leg-right", [542, 867, 165, 124]),
  part("jarik", "torso", [332, 686, 362, 243]),
  part("forearm-left", "forearm-left", [223, 578, 161, 153]),
  part("forearm-right", "forearm-right", [638, 579, 161, 152]),
  part("upper-arm-left", "upper-arm-left", [310, 523, 142, 147]),
  part("upper-arm-right", "upper-arm-right", [576, 522, 137, 150]),
  part("neck", "torso", [436, 473, 157, 93]),
  part("torso", "torso", [374, 505, 271, 218]),
  part("head", "head", [259, 166, 511, 353]),
  part("blangkon", "head", [281, 64, 463, 208]),
  part("eye-left", "head", [312, 237, 132, 138], eyeFeature("left")),
  part("eye-right", "head", [599, 237, 125, 137], eyeFeature("right")),
  part("brow-left", "head", [325, 219, 101, 29], browFeature("left")),
  part("brow-right", "head", [610, 219, 100, 29], browFeature("right")),
  part("mouth-smile", "head", [401, 392, 239, 44], mouthFeature("smile")),
  part("mouth-talk", "head", [439, 394, 158, 64], mouthFeature("talk")),
  part("mouth-o", "head", [485, 386, 66, 68], mouthFeature("o")),
  part("mouth-grin", "head", [409, 387, 225, 82], mouthFeature("grin")),
];

export const JAWA_RIG: NusaRig = {
  folder: "/nusa/jawa-rig",
  stage: { x: 126, y: 0, width: 768, height: 1008 },
  pivots: {
    body: { x: 510, y: 990 },
    tail: { x: 630, y: 760 },
    "leg-left": { x: 392, y: 880 },
    "leg-right": { x: 625, y: 880 },
    torso: { x: 510, y: 700 },
    "upper-arm-left": { x: 430, y: 545 },
    "forearm-left": { x: 360, y: 615 },
    "upper-arm-right": { x: 598, y: 545 },
    "forearm-right": { x: 665, y: 615 },
    head: { x: 514, y: 505 },
  },
  parts: JAWA_PARTS,
};
