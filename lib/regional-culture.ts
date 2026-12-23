import type { LanguageCode } from "@/lib/languages";

export type RegionalEmblem = "wayang" | "kujang";
export type RegionalMotif = "kawung" | "mega-mendung";

export type RegionalCulture = {
  emblem: RegionalEmblem;
  motif: RegionalMotif;
};

// Lambang dan motif kain yang paling dikenal dari daerah penutur tiap bahasa.
export const REGIONAL_CULTURES: Record<LanguageCode, RegionalCulture> = {
  jv: { emblem: "wayang", motif: "kawung" },
  su: { emblem: "kujang", motif: "mega-mendung" },
};
