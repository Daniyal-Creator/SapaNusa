import type { NusaJoint, NusaRig, RigPoint } from "@/lib/nusa-rig";
import {
  applyAffine,
  type Affine,
  type JointMotion,
} from "@/lib/nusa-skeleton";

// Nusa menebas dengan keris di tangan kanan gambar (sisi yang menghadap lawan): keris diangkat tinggi
// selama berlari, diayunkan ke bawah depan tepat saat tiba di depan lawan (450 ms, sama dengan
// animasi melee-dash), ditahan sebentar, lalu lengan kembali turun dan keris disarungkan.

/** Lama satu tebasan, sama dengan animasi lari melee-dash. */
export const KERIS_SLASH_MS = 1000;

type SlashPose = {
  atMs: number;
  upperArm: number;
  forearm: number;
  /** Sudut bilah terhadap lengan bawah: pergelangan menekuk ke belakang saat ancang-ancang, lurus saat menebas. */
  wrist: number;
  /** Tangan satunya sedikit terbuka untuk menjaga keseimbangan. */
  otherArm: number;
  /** Condong badan: negatif ke belakang saat mengambil ancang-ancang, positif ke depan saat menebas. */
  lean: number;
};

const SLASH_POSES: readonly SlashPose[] = [
  { atMs: 0, upperArm: 0, forearm: 0, wrist: -60, otherArm: 0, lean: 0 },
  { atMs: 280, upperArm: -82, forearm: -5, wrist: 0, otherArm: 25, lean: -5 },
  { atMs: 380, upperArm: -90, forearm: -8, wrist: -8, otherArm: 25, lean: -6 },
  { atMs: 460, upperArm: -38, forearm: 12, wrist: 35, otherArm: 15, lean: 9 },
  { atMs: 680, upperArm: -40, forearm: 10, wrist: 30, otherArm: 15, lean: 6 },
  { atMs: 950, upperArm: 0, forearm: 0, wrist: -40, otherArm: 0, lean: 0 },
];

// Ayunan dari atas ke bawah dipercepat di akhir supaya terasa menghantam; gerakan lain luwes.
const STRIKE_START_MS = 380;

function easeInOut(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

function easeIn(progress: number) {
  return progress * progress * progress;
}

function getSlashPose(sinceSlashMs: number): SlashPose {
  const last = SLASH_POSES[SLASH_POSES.length - 1];
  if (sinceSlashMs >= last.atMs) return last;
  const nextIndex = SLASH_POSES.findIndex(({ atMs }) => atMs > sinceSlashMs);
  const from = SLASH_POSES[Math.max(nextIndex - 1, 0)];
  const to = SLASH_POSES[nextIndex];
  const linear = (sinceSlashMs - from.atMs) / (to.atMs - from.atMs);
  const progress =
    from.atMs === STRIKE_START_MS ? easeIn(linear) : easeInOut(linear);
  const mix = (start: number, end: number) => start + (end - start) * progress;
  return {
    atMs: sinceSlashMs,
    upperArm: mix(from.upperArm, to.upperArm),
    forearm: mix(from.forearm, to.forearm),
    wrist: mix(from.wrist, to.wrist),
    otherArm: mix(from.otherArm, to.otherArm),
    lean: mix(from.lean, to.lean),
  };
}

/** Menimpa sudut lengan dan condong badan dengan gerak tebasan pada saat itu. */
export function applyKerisSlash(
  joints: Record<NusaJoint, JointMotion>,
  sinceSlashMs: number,
) {
  const pose = getSlashPose(sinceSlashMs);
  joints["upper-arm-right"].rotation = pose.upperArm;
  joints["forearm-right"].rotation = pose.forearm;
  joints["upper-arm-left"].rotation = pose.otherArm;
  joints["forearm-left"].rotation = 0;
  joints.body.rotation += pose.lean;
}

// Letak kepalan tangan di potongan lengan bawah, sebagai bagian lebar dan tinggi kotaknya. Sama untuk
// semua busana bersendi karena potongan lengannya digambar dengan susunan yang sama.
const FIST_IN_FOREARM = { x: 0.7, y: 0.67 } as const;
// Panjang keris dibanding lebar potongan lengan bawah, supaya ukurannya pas di semua busana.
const KERIS_LENGTH_PER_FOREARM = 2.3;
const FADE_MS = 120;

export type HeldKerisPlacement = {
  /** Kepalan tangan dalam piksel rakitan. */
  fist: RigPoint;
  /** Sudut bilah dalam derajat searah jarum jam, 0 berarti menghadap ke kanan. */
  angleDeg: number;
  /** Panjang keris dalam piksel rakitan. */
  length: number;
  opacity: number;
};

function getForearmFist(rig: NusaRig): RigPoint {
  const forearm = rig.parts.find((part) => part.joint === "forearm-right");
  const box = forearm?.box ?? { x: 0, y: 0, width: 0, height: 0 };
  return {
    x: box.x + box.width * FIST_IN_FOREARM.x,
    y: box.y + box.height * FIST_IN_FOREARM.y,
  };
}

/** Letak keris di kepalan yang mengikuti sendi lengan bawah; null setelah keris disarungkan. */
export function getHeldKerisPlacement(
  rig: NusaRig,
  forearmMatrix: Affine,
  sinceSlashMs: number,
): HeldKerisPlacement | null {
  if (sinceSlashMs >= KERIS_SLASH_MS) return null;
  const forearm = rig.parts.find((part) => part.joint === "forearm-right");
  if (!forearm) return null;
  const restingFist = getForearmFist(rig);
  const fist = applyAffine(forearmMatrix, restingFist.x, restingFist.y);
  const forearmTurnDeg =
    (Math.atan2(forearmMatrix[1], forearmMatrix[0]) * 180) / Math.PI;
  const fadeIn = Math.min(sinceSlashMs / FADE_MS, 1);
  const fadeOut = Math.min((KERIS_SLASH_MS - sinceSlashMs) / FADE_MS, 1);
  return {
    fist,
    angleDeg: forearmTurnDeg + getSlashPose(sinceSlashMs).wrist,
    length: forearm.box.width * KERIS_LENGTH_PER_FOREARM,
    opacity: Math.min(fadeIn, fadeOut),
  };
}
