import type { LanguageCode } from "@/lib/languages";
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

export const CARDS_PER_CHOICE = 3;

// shortcut: membaca data contoh, ganti dengan query Drizzle ke roleplay_cards saat backend dipasang.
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

// shortcut: membaca data contoh, ganti dengan query Drizzle ke roleplay_cards saat backend dipasang.
export async function getRoleplayCard(
  cardId: string,
): Promise<RoleplayCard | undefined> {
  return ROLEPLAY_CARD_SEEDS.find(({ id }) => id === cardId);
}
