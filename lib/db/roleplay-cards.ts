import type { LanguageCode } from "@/lib/languages";
import { CARDS_PER_CHOICE } from "@/lib/game/roleplay-card-choice";
import { ROLEPLAY_CARD_SEEDS } from "./roleplay-card-seeds";

export type RoleplayGoal = {
  description: string;
  // Tujuan tercentang saat frasa ini terucap di sesi.
  keyPhrase: string;
};

export type RoleplayCard = {
  id: string;
  languageCode: LanguageCode;
  minLevel: number;
  title: string;
  situation: string;
  roleA: string;
  roleB: string;
  goals: RoleplayGoal[];
  exampleLines: string[];
};

// Kartu Roleplay tetap di kode (ADR 0001), dibaca lewat fungsi ini saja.

export async function getRoleplayCards(
  languageCode: LanguageCode,
  level: number,
): Promise<RoleplayCard[]> {
  return ROLEPLAY_CARD_SEEDS.filter(
    (card) => card.languageCode === languageCode && card.minLevel <= level,
  )
    .sort((first, second) => second.minLevel - first.minLevel)
    .slice(0, CARDS_PER_CHOICE);
}

export async function getRoleplayCard(
  cardId: string,
): Promise<RoleplayCard | undefined> {
  return ROLEPLAY_CARD_SEEDS.find(({ id }) => id === cardId);
}
