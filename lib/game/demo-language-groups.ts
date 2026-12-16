import type { RegionalLanguage } from "@/lib/map/regional-languages";
import type { RandomSource } from "./random";

// Urutan dari barat ke timur, seperti orang membaca peta Indonesia.
export const DEMO_ISLANDS = [
  "sumatera",
  "jawa",
  "bali-nusa-tenggara",
  "kalimantan",
  "sulawesi",
  "maluku-papua",
] as const;
export type DemoIsland = (typeof DEMO_ISLANDS)[number];

const LANGUAGE_ISLANDS: Record<string, DemoIsland> = {
  ace: "sumatera",
  btk: "sumatera",
  min: "sumatera",
  msy: "sumatera",
  plm: "sumatera",
  ljp: "sumatera",
  jv: "jawa",
  su: "jawa",
  bew: "jawa",
  ban: "bali-nusa-tenggara",
  sas: "bali-nusa-tenggara",
  ntt: "bali-nusa-tenggara",
  dyk: "kalimantan",
  bjn: "kalimantan",
  kty: "kalimantan",
  bug: "sulawesi",
  mnd: "sulawesi",
  kai: "sulawesi",
  amb: "maluku-papua",
  pap: "maluku-papua",
};

export type DemoLanguageGroup = {
  island: DemoIsland;
  languages: RegionalLanguage[];
};

export function findDemoIsland(languageCode: string): DemoIsland | null {
  return LANGUAGE_ISLANDS[languageCode] ?? null;
}

export function groupDemoLanguages(
  languages: readonly RegionalLanguage[],
): DemoLanguageGroup[] {
  return DEMO_ISLANDS.map((island) => ({
    island,
    languages: languages.filter(
      (language) => findDemoIsland(language.code) === island,
    ),
  })).filter((group) => group.languages.length > 0);
}

/** Pilihan "Acak aja": selalu berganti dari bahasa yang sedang dipilih bila masih ada pilihan lain. */
export function pickRandomLanguage(
  languages: readonly RegionalLanguage[],
  currentCode: string | null,
  random: RandomSource,
): RegionalLanguage {
  const candidates = languages.filter(({ code }) => code !== currentCode);
  const pool = candidates.length > 0 ? candidates : languages;
  return pool[Math.floor(random() * pool.length)];
}
