export const NUSA_OUTFITS = ["jv", "su"] as const;
export type NusaOutfit = (typeof NUSA_OUTFITS)[number];

export const NUSA_MOODS = [
  "idle",
  "wave",
  "talk",
  "happy",
  "think",
  "sad",
  "bored",
] as const;
export type NusaMood = (typeof NUSA_MOODS)[number];

// Urutan pose saat Nusa melompat antarpijakan di jalur belajar.
export const PATH_JUMP_POSES = [
  "jump-stand",
  "jump-windup",
  "jump-leap",
  "jump-apex",
  "jump-fall",
  "jump-land",
] as const;
export type PathJumpPose = (typeof PATH_JUMP_POSES)[number];

// Frame jalan dari ilustrator, menghadap kanan, dipotong rata untuk semua busana.
export const WALK_FRAME_COUNT = 8;
export const WALK_FRAME_SIZE = { width: 316, height: 428 } as const;

export function getWalkFrameSrc(outfit: NusaOutfit, frameIndex: number) {
  return `/nusa/${outfit}/walk-${String(frameIndex + 1).padStart(2, "0")}.webp`;
}

// Lembar sprite Nusa yang bosan perlahan duduk: 4 pose ilustrator dengan gambar perantara di antaranya, dari berdiri ke duduk.
export const BORED_SIT_FRAME_COUNT = 16;

export type RigLayerName =
  | "tail"
  | "body"
  | "hand"
  | "sleeve"
  | "head"
  | "sclera"
  | "iris"
  | "head-eyeless"
  | "sad-body"
  | "sad-tail"
  | "cheer"
  | PathJumpPose
  | "bored-sit-sprite";

type Offset = { x: number; y: number };

export type TearSpot = { x: number; y: number; delaySeconds: number };

/** Pose sedih utuh dari ilustrator, dipakai menggantikan rig saat jawaban salah. */
type SadPose = {
  tailPivot: string;
  /** Ujung aliran air mata di pipi, dalam koordinat POSE_VIEWBOX. */
  tearSpots: TearSpot[];
};

/** Pose duduk bosan dari ilustrator; not musik keluar dari mulutnya. */
type BoredPose = {
  /** Titik munculnya not, tepat di depan moncong agar tidak menutupi wajah; koordinat POSE_VIEWBOX. */
  noteOrigin: Offset;
};

type Rig = {
  aspectRatio: string;
  faceViewBox: string;
  browOffset: Offset;
  sweatOffset: Offset;
  sadPose: SadPose;
  boredPose: BoredPose;
  pivots: { tail: string; shoulder: string; wrist: string; head: string };
};

export const NUSA_RIGS: Record<NusaOutfit, Rig> = {
  jv: {
    aspectRatio: "497 / 673",
    faceViewBox: "0 0 690 935",
    browOffset: { x: 0, y: 0 },
    sweatOffset: { x: 0, y: 0 },
    boredPose: { noteOrigin: { x: 841, y: 659 } },
    sadPose: {
      tailPivot: "70.3% 79.5%",
      tearSpots: [
        { x: 100, y: 722, delaySeconds: 0 },
        { x: 472, y: 720, delaySeconds: 0.6 },
        { x: 100, y: 722, delaySeconds: 0.9 },
        { x: 472, y: 720, delaySeconds: 1.5 },
      ],
    },
    pivots: {
      tail: "74.35% 77.01%",
      shoulder: "31.22% 52.51%",
      wrist: "16.67% 55.29%",
      head: "41.01% 51.98%",
    },
  },
  su: {
    aspectRatio: "497 / 680",
    faceViewBox: "0 0 690 945",
    browOffset: { x: -2, y: 24 },
    sweatOffset: { x: 6, y: 46 },
    boredPose: { noteOrigin: { x: 829, y: 695 } },
    sadPose: {
      tailPivot: "71.4% 81.2%",
      tearSpots: [
        { x: 108, y: 720, delaySeconds: 0 },
        { x: 472, y: 714, delaySeconds: 0.6 },
        { x: 108, y: 720, delaySeconds: 0.9 },
        { x: 472, y: 714, delaySeconds: 1.5 },
      ],
    },
    pivots: {
      tail: "73.19% 77.78%",
      shoulder: "36.33% 52.38%",
      wrist: "15.22% 57.57%",
      head: "41.3% 52.49%",
    },
  },
};

export function getLayerSrc(outfit: NusaOutfit, layer: RigLayerName) {
  return `/nusa/${outfit}/${layer}.webp`;
}

// Gambar wajah bingung memakai koordinat rig Jawa; rig lain menggesernya lewat browOffset dan sweatOffset.
export const BROW_PATH =
  "M432.7 223.1 C434.0 223.6 439.5 220.7 442.7 219.6 C445.9 218.4 448.9 217.2 451.9 216.1 C455.0 215.1 457.9 214.2 460.9 213.3 C463.8 212.5 466.7 211.8 469.6 211.1 C472.5 210.5 475.4 210.0 478.3 209.5 C481.2 209.1 484.2 208.8 487.1 208.5 C490.1 208.3 493.1 208.2 496.2 208.0 C499.3 207.8 504.8 208.2 505.8 207.3 C506.7 206.4 504.0 203.6 501.7 202.4 C499.4 201.2 495.3 200.6 492.0 200.1 C488.8 199.5 485.5 199.3 482.2 199.3 C478.9 199.3 475.6 199.5 472.3 200.0 C469.0 200.5 465.7 201.2 462.5 202.1 C459.3 203.0 456.1 204.2 453.0 205.6 C449.8 207.0 446.7 208.6 443.8 210.5 C440.8 212.3 436.9 214.6 435.1 216.7 C433.2 218.8 431.4 222.6 432.7 223.1 Z";

export const SWEAT_OUTER_PATH =
  "M588.0 255.8 C588.2 255.8 588.2 256.1 588.6 256.7 C589.1 257.3 589.7 258.2 590.5 259.4 C591.2 260.5 592.2 262.0 593.1 263.6 C594.1 265.2 595.2 267.1 596.2 269.1 C597.2 271.1 598.3 273.3 599.2 275.5 C600.0 277.7 600.9 280.1 601.4 282.4 C602.0 284.7 602.4 287.1 602.6 289.3 C602.7 291.5 602.6 293.7 602.2 295.7 C601.9 297.7 601.3 299.6 600.4 301.2 C599.6 302.8 598.4 304.3 597.2 305.4 C595.9 306.6 594.4 307.5 592.9 308.1 C591.3 308.7 589.6 309.0 588.0 309.0 C586.4 309.0 584.7 308.7 583.1 308.1 C581.6 307.5 580.1 306.6 578.8 305.4 C577.6 304.3 576.4 302.8 575.6 301.2 C574.7 299.6 574.1 297.7 573.8 295.7 C573.4 293.7 573.3 291.5 573.4 289.3 C573.6 287.1 574.0 284.7 574.6 282.4 C575.1 280.1 576.0 277.7 576.8 275.5 C577.7 273.3 578.8 271.1 579.8 269.1 C580.8 267.1 581.9 265.2 582.9 263.6 C583.8 262.0 584.8 260.5 585.5 259.4 C586.3 258.2 586.9 257.3 587.4 256.7 C587.8 256.1 587.8 255.8 588.0 255.8 Z";

export const SWEAT_INNER_PATH =
  "M588.0 261.5 C588.2 261.5 588.2 261.7 588.5 262.2 C588.8 262.7 589.4 263.4 590.0 264.4 C590.6 265.3 591.3 266.4 592.1 267.7 C592.9 269.0 593.8 270.6 594.6 272.1 C595.4 273.7 596.2 275.5 596.9 277.3 C597.6 279.0 598.3 280.9 598.7 282.8 C599.2 284.6 599.5 286.5 599.6 288.3 C599.8 290.1 599.7 291.8 599.4 293.4 C599.1 295.0 598.6 296.5 597.9 297.8 C597.3 299.1 596.3 300.3 595.3 301.2 C594.3 302.1 593.1 302.9 591.9 303.3 C590.7 303.8 589.3 304.1 588.0 304.1 C586.7 304.1 585.3 303.8 584.1 303.3 C582.9 302.9 581.7 302.1 580.7 301.2 C579.7 300.3 578.7 299.1 578.1 297.8 C577.4 296.5 576.9 295.0 576.6 293.4 C576.3 291.8 576.2 290.1 576.4 288.3 C576.5 286.5 576.8 284.6 577.3 282.8 C577.7 280.9 578.4 279.0 579.1 277.3 C579.8 275.5 580.6 273.7 581.4 272.1 C582.2 270.6 583.1 269.0 583.9 267.7 C584.7 266.4 585.4 265.3 586.0 264.4 C586.6 263.4 587.2 262.7 587.5 262.2 C587.8 261.7 587.8 261.5 588.0 261.5 Z";

export const SWEAT_HIGHLIGHT = { cx: 580, cy: 289.1, rx: 4.4, ry: 6.8 };

// Warna ilustrasi tetesan keringat dan air mata; sengaja di luar tema karena bagian dari gambar Nusa.
export const WATER_DROP_COLORS = {
  outer: "#3e78b4",
  inner: "#aadaf6",
  highlight: "#ffffff",
  highlightOpacity: 0.9,
};

// Tetes air mata berpusat di titik asal agar mudah ditempatkan di ujung aliran air mata.
export const TEAR_PATH =
  "M0 -16 C6 -7 11 0 11 6 A11 11 0 1 1 -11 6 C-11 0 -6 -7 0 -16Z";
export const TEAR_INNER_SCALE = 0.65;

// Semua gambar pose utuh (sedih dan bersorak) dipotong ke ukuran yang sama dengan kaki di dasar gambar.
export const POSE_VIEWBOX = "0 0 910 1232";
// Pose duduk bosan melebar ke kanan karena ekornya; kanvasnya lebih lebar dari kotak Nusa dan dirata kiri.
export const BORED_POSE_CANVAS_WIDTH = "122%";
// Dua tetes air mata bergantian per sisi.
export const SAD_POSE_TEAR_SCALE = 2;

// Ukuran gambar pose utuh (bersorak dan sedih) dalam piksel, dipakai untuk memotong wajahnya.
const POSE_IMAGE_SIZE = { width: 746, height: 1010 };

export type NusaFaceMood = "happy" | "sad";

/** Kotak persegi di sekitar kepala pada gambar pose utuh, dalam piksel gambar. */
type FaceCrop = { x: number; y: number; size: number };

const FACE_POSE_LAYERS: Record<NusaFaceMood, RigLayerName> = {
  happy: "cheer",
  sad: "sad-body",
};

const FACE_CROPS: Record<NusaOutfit, Record<NusaFaceMood, FaceCrop>> = {
  jv: {
    happy: { x: 140, y: 70, size: 520 },
    sad: { x: 20, y: 50, size: 560 },
  },
  su: {
    happy: { x: 140, y: 40, size: 520 },
    sad: { x: 20, y: 40, size: 560 },
  },
};

function toPercent(value: number) {
  return `${(value * 100).toFixed(2)}%`;
}

/** Gaya latar CSS yang menampilkan hanya wajah Nusa dari gambar pose utuhnya. */
export function getFaceBackground(outfit: NusaOutfit, mood: NusaFaceMood) {
  const { x, y, size } = FACE_CROPS[outfit][mood];
  return {
    backgroundImage: `url(${getLayerSrc(outfit, FACE_POSE_LAYERS[mood])})`,
    backgroundSize: toPercent(POSE_IMAGE_SIZE.width / size),
    backgroundPosition: `${toPercent(x / (POSE_IMAGE_SIZE.width - size))} ${toPercent(y / (POSE_IMAGE_SIZE.height - size))}`,
  };
}
