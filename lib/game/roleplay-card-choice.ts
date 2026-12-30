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

/** Banyaknya Kartu Roleplay yang ditawarkan kepada kedua pemain. */
export const CARDS_PER_CHOICE = 3;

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

/** Kartu yang sedang dilirik pemain di layar pilih kartu, dibagikan lewat Presence ke partnernya. */
export const cardPickSchema = z.object({
  cardId: z.string(),
  isLocked: z.boolean(),
});

export type CardPick = z.infer<typeof cardPickSchema>;

// Bila pilihan berbeda, sorotan berpindah bolak-balik antara dua kartu sebanyak ini sebelum berhenti di pemenang.
const DRAW_HOPS = 9;

/**
 * Urutan kartu yang disorot saat undian: bergantian antara kedua pilihan dan selalu berakhir di kartu terpilih.
 * Pilihan yang sama tidak perlu diundi, jadi langsung kartu terpilih.
 */
export function buildDrawSequence(
  ownCardId: string,
  partnerCardId: string,
  chosenCardId: string,
): string[] {
  if (ownCardId === partnerCardId) return [chosenCardId];
  const loserCardId = chosenCardId === ownCardId ? partnerCardId : ownCardId;
  return Array.from({ length: DRAW_HOPS }, (_, hop) =>
    (DRAW_HOPS - 1 - hop) % 2 === 0 ? chosenCardId : loserCardId,
  );
}

export type PickStage = "browsing" | "looking" | "locked";

/** Tahap pilih kartu seorang pemain, menentukan gelembung ucapan dan ekspresi Nusa-nya. */
export function getPickStage(pick: CardPick | null): PickStage {
  if (!pick) return "browsing";
  return pick.isLocked ? "locked" : "looking";
}
