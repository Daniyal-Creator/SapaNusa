import { listOutfitCollection } from "@/lib/landing-outfits";
import type { NusaOutfit } from "@/lib/nusa-outfit";

const OUTFIT_BY_LANGUAGE = new Map<string, NusaOutfit>(
  listOutfitCollection().map((item) => [item.code, item.outfit]),
);

/** Baju adat Nusa untuk bahasa yang diadu, atau undefined bila belum ada gambarnya. */
export function findDemoOutfit(languageCode: string): NusaOutfit | undefined {
  return OUTFIT_BY_LANGUAGE.get(languageCode);
}
