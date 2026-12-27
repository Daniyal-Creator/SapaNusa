import { type Track } from "@/lib/invitation-scene/keyframe-track";
import type { ArmSide } from "@/lib/invitation-scene/mascot";
import type { NusaFace, NusaMouth, RigPoint } from "@/lib/nusa-rig";

// Adegan menyimpan ditulis sebagai jalur nilai: tiap properti punya daftar waktu dan nilai yang
// dicapai. Jarak dalam piksel rakitan, sudut dalam derajat (positif searah jarum jam), dan waktu
// dalam milidetik sejak adegan dimulai.

export type SavingActivity = "lesson" | "aksara";
export type SavingStatus = "saving" | "success" | "error";
/** Adegan yang diputar: menyimpan berulang terus, gagal sekali lalu diam. */
export type SavingClip = "saving" | "error";

/** Lama satu siklus menyimpan; hasil tidak ditampilkan sebelum satu siklus selesai. */
export const SAVING_CYCLE_MS = 3000;

export type BodyPosture = {
  headTurn: number;
  headDrop: number;
  bodyLift: number;
  bodyTurn: number;
  /** Arah pandang, −1 sampai 1 di tiap sumbu. */
  gazeX: number;
  gazeY: number;
  browLift: number;
  browTilt: number;
  eyeOpenness: number;
  /** Ayunan ekor tambahan saat Nusa senang, 0 sampai 1. */
  tailWag: number;
  // Arah tekuk siku; lihat poseArm.
  leftBend: number;
  rightBend: number;
  /** Tanda tanya di atas kepala, 0 tersembunyi sampai 1 tampil penuh. */
  question: number;
};

export const RESTING_BODY: BodyPosture = {
  headTurn: 0,
  headDrop: 0,
  bodyLift: 0,
  bodyTurn: 0,
  gazeX: 0,
  gazeY: 0,
  browLift: 0,
  browTilt: 0,
  eyeOpenness: 1,
  tailWag: 0,
  leftBend: 1,
  rightBend: -1,
  question: 0,
};

export type FaceCue = {
  atMs: number;
  face: NusaFace | null;
  mouth: NusaMouth;
};

export type ClipScript<Posture> = {
  tracks: Partial<Record<keyof Posture, Track>>;
  faces: readonly FaceCue[];
};

export type HandTargets = Record<ArmSide, RigPoint>;

export type SceneScript<Posture extends BodyPosture> = {
  rest: Posture;
  clips: Record<SavingClip, ClipScript<Posture>>;
  getHands: (posture: Posture) => HandTargets;
  /** Nusa duduk di balik meja: kakinya tersembunyi dan badannya lebih rendah. */
  isSeated: boolean;
};

export function mixPoints(
  from: RigPoint,
  to: RigPoint,
  weight: number,
): RigPoint {
  return {
    x: from.x + (to.x - from.x) * weight,
    y: from.y + (to.y - from.y) * weight,
  };
}
