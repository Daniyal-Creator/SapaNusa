import type { RandomSource } from "./random";

export type CardChoiceResult = { cardId: string; wasDrawn: boolean };

// Pilihan sama langsung dipakai; bila berbeda, salah satu diundi agar adil bagi kedua pemain.
export function resolveCardChoice(
  ownCardId: string,
  opponentCardId: string,
  random: RandomSource,
): CardChoiceResult {
  if (ownCardId === opponentCardId) {
    return { cardId: ownCardId, wasDrawn: false };
  }
  return {
    cardId: random() < 0.5 ? ownCardId : opponentCardId,
    wasDrawn: true,
  };
}
