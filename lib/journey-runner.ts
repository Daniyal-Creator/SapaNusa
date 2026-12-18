import type { LanguageCode } from "@/lib/languages";

/** Nusa di scrollbar kanvas: berlari saat digeser, diam sejenak, lalu senang. */
export type RunnerPhase = "running" | "resting" | "happy";
export type RunnerFacing = "left" | "right";

export const RUN_FRAME_COUNT = 8;
// 8 gambar × 75 ms ≈ 1,7 langkah per detik: terasa berlari tanpa terlihat terburu-buru.
export const RUN_FRAME_DURATION_MS = 75;
// Jeda tanpa geseran yang dianggap kanvas sudah berhenti (termasuk sisa momentum trackpad).
export const SCROLL_SETTLE_MS = 180;
// Nusa menarik napas sebentar sebelum tampil senang.
export const REST_BEFORE_HAPPY_MS = 650;
/** Rasio lebar/tinggi gambar lari (sudah dipotong rata untuk semua busana). */
export const RUN_FRAME_ASPECT_RATIO = "283 / 260";

// Geseran sekecil ini dianggap getaran trackpad, bukan perubahan arah lari.
const MIN_DIRECTION_DELTA_PX = 2;

export function getNextRunFrame(frameIndex: number): number {
  return (frameIndex + 1) % RUN_FRAME_COUNT;
}

export function getRunnerFacing(
  scrollDelta: number,
  previousFacing: RunnerFacing,
): RunnerFacing {
  if (Math.abs(scrollDelta) < MIN_DIRECTION_DELTA_PX) return previousFacing;
  return scrollDelta > 0 ? "right" : "left";
}

export function getRunFrameSrc(
  outfit: LanguageCode,
  frameIndex: number,
): string {
  const frameNumber = String(frameIndex + 1).padStart(2, "0");
  return `/nusa/${outfit}/run-${frameNumber}.webp`;
}
