import { z } from "zod";
import { FRIENDS_PATH } from "@/lib/friendship";
import {
  isLanguageCode,
  LANGUAGE_CODES,
  languageCodeSchema,
  type LanguageCode,
} from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";

export const GLOBAL_BOARD = "global";

/** Papan Ajakan: Papan Global atau satu Grup Bahasa menurut kode bahasanya. */
export const boardKeySchema = z.union([
  z.literal(GLOBAL_BOARD),
  languageCodeSchema,
]);
export type BoardKey = z.infer<typeof boardKeySchema>;

/** Channel private satu Papan Ajakan; policy di migrasi memakai bentuk yang sama. */
export function boardTopic(boardKey: BoardKey): string {
  return `papan:${boardKey}`;
}

export const FRIENDS_TABS = ["teman", "grup", "global"] as const;
export type FriendsTab = (typeof FRIENDS_TABS)[number];
export const FRIENDS_TAB_PARAM = "tab";

export function parseFriendsTab(
  value: string | string[] | undefined,
): FriendsTab {
  const candidate = Array.isArray(value) ? value[0] : value;
  return FRIENDS_TABS.find((tab) => tab === candidate) ?? "teman";
}

export function friendsTabHref(tab: FriendsTab, language?: LanguageCode) {
  const params = new URLSearchParams({ [FRIENDS_TAB_PARAM]: tab });
  if (language) params.set(LANGUAGE_PARAM, language);
  return `${FRIENDS_PATH}?${params}`;
}

/** Grup Bahasa yang dibuka: yang diminta, atau grup pertama yang diikuti Akun, atau grup pertama. */
export function pickLanguageGroup(
  requested: string | undefined,
  memberCodes: LanguageCode[],
): LanguageCode {
  if (requested && isLanguageCode(requested)) return requested;
  return memberCodes[0] ?? LANGUAGE_CODES[0];
}
