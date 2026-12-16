import {
  REGIONAL_LANGUAGES,
  type LanguageMode,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import { getOutfitForLanguage, type NusaOutfit } from "@/lib/nusa-outfit";

// Hero tetap memakai Nusa Jawa; bagian lain landing masing-masing memakai busana daerah berbeda,
// supaya sepanjang halaman pengunjung melihat sebanyak mungkin daerah.
export const LANDING_SECTION_OUTFITS = {
  aboutLeft: "aceh",
  aboutRight: "ambon",
  mapPanel: "batak-toba",
  signUpBanner: "lampung",
} as const satisfies Record<string, NusaOutfit>;

// Peta sengaja tidak memetakan Jawa (panelnya memakai Nusa Jawa animasi), jadi koleksi mengisinya sendiri.
const COLLECTION_FALLBACK_OUTFITS: Partial<Record<string, NusaOutfit>> = {
  jv: "jawa",
};

export type OutfitCollectionItem = {
  code: string;
  languageName: string;
  mode: LanguageMode;
  outfit: NusaOutfit;
};

/** Satu baju adat Nusa untuk tiap bahasa di peta, untuk deretan "Koleksi Baju Adat Nusa". */
export function listOutfitCollection(
  languages: readonly RegionalLanguage[] = REGIONAL_LANGUAGES,
): OutfitCollectionItem[] {
  return languages.flatMap((language) => {
    const outfit =
      getOutfitForLanguage(language.code) ??
      COLLECTION_FALLBACK_OUTFITS[language.code];
    if (!outfit) return [];
    return [
      {
        code: language.code,
        languageName: language.name,
        mode: language.mode,
        outfit,
      },
    ];
  });
}
