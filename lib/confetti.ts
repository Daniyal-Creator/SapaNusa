import { pickInRange, type RandomSource } from "@/lib/game/random";

export type ConfettiPiece = {
  /** Posisi awal dalam persen lebar wadah. */
  startPercent: number;
  /** Geser ke samping saat jatuh, dalam rem. Negatif berarti ke kiri. */
  driftRem: number;
  delayMs: number;
  durationMs: number;
  colorIndex: number;
  isRound: boolean;
};

const START_RANGE_PERCENT = { min: 4, max: 96 };
const DRIFT_RANGE_REM = { min: -4, max: 4 };
const DELAY_RANGE_MS = { min: 0, max: 400 };
const DURATION_RANGE_MS = { min: 1_400, max: 2_200 };
const ROUND_PIECE_CHANCE = 0.35;

/** Kepingan konfeti diacak sekali di awal supaya jatuhnya tidak terlihat seragam. */
export function createConfettiPieces(
  count: number,
  colorCount: number,
  random: RandomSource,
): ConfettiPiece[] {
  return Array.from({ length: count }, () => ({
    startPercent: Math.round(pickInRange(START_RANGE_PERCENT, random)),
    driftRem: Number(pickInRange(DRIFT_RANGE_REM, random).toFixed(2)),
    delayMs: Math.round(pickInRange(DELAY_RANGE_MS, random)),
    durationMs: Math.round(pickInRange(DURATION_RANGE_MS, random)),
    colorIndex: Math.floor(random() * colorCount),
    isRound: random() < ROUND_PIECE_CHANCE,
  }));
}
