import { z } from "zod";
import type { RandomSource } from "./random";

// Server mengabarkan kartu terpilih ke channel Room; pemilih pertama menunggu event ini.
export const CARD_CHOSEN_EVENT = "cards:chosen";

export const cardChoiceResultSchema = z.object({
  cardId: z.string(),
  wasDrawn: z.boolean(),
});

export type CardChoiceResult = z.infer<typeof cardChoiceResultSchema>;

const VOTES_NEEDED = 2;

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

// Kartu baru ditentukan setelah kedua pemain memilih; sebelum itu null.
export function tallyCardVotes(
  votes: (string | null)[],
  random: RandomSource,
): CardChoiceResult | null {
  const cast = votes.filter((vote): vote is string => vote !== null);
  if (cast.length < VOTES_NEEDED) return null;
  return resolveCardChoice(cast[0], cast[1], random);
}
