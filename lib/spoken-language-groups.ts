import {
  SPOKEN_LANGUAGE_NAMES,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";

// Urutan dari barat ke timur, seperti orang membaca peta Indonesia.
export const ISLAND_GROUPS = [
  "sumatera",
  "jawa",
  "kalimantan",
  "sulawesi",
  "bali-nusa-tenggara",
] as const;
export type IslandGroup = (typeof ISLAND_GROUPS)[number];

const LANGUAGE_ISLANDS: Record<SpokenLanguageCode, IslandGroup> = {
  ace: "sumatera",
  btk: "sumatera",
  min: "sumatera",
  ms: "sumatera",
  ljp: "sumatera",
  jv: "jawa",
  su: "jawa",
  mad: "jawa",
  bew: "jawa",
  bjn: "kalimantan",
  bug: "sulawesi",
  ban: "bali-nusa-tenggara",
  sas: "bali-nusa-tenggara",
};

export type SpokenLanguageGroup = {
  island: IslandGroup;
  codes: SpokenLanguageCode[];
};

const SPOKEN_LANGUAGE_CODES = Object.keys(
  SPOKEN_LANGUAGE_NAMES,
) as SpokenLanguageCode[];

export const SPOKEN_LANGUAGE_GROUPS: SpokenLanguageGroup[] = ISLAND_GROUPS.map(
  (island) => ({
    island,
    codes: SPOKEN_LANGUAGE_CODES.filter(
      (code) => LANGUAGE_ISLANDS[code] === island,
    ),
  }),
);
