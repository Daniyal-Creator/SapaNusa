import {
  REGIONAL_LANGUAGES,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";

export type ShortGreeting = {
  code: string;
  languageName: string;
  phrase: string;
};

// Bahasa yang sapaannya bergantian di gelembung Nusa pada hero: dua Materi Lengkap dulu,
// lalu beberapa daerah lain supaya pengunjung langsung melihat banyaknya bahasa.
const HERO_GREETING_CODES = ["su", "jv", "btk", "ban", "ljp", "ace"] as const;

const SENTENCE_END = /[!?.]/;

/** Kalimat pertama sapaan, tanpa tanda bacanya, supaya muat di gelembung dan strip berjalan. */
export function toShortPhrase(greeting: string): string {
  return greeting.split(SENTENCE_END)[0].trim();
}

function toShortGreeting(language: RegionalLanguage): ShortGreeting {
  return {
    code: language.code,
    languageName: language.name,
    phrase: toShortPhrase(language.greeting),
  };
}

/** Satu sapaan pendek untuk tiap bahasa di peta, untuk strip sapaan berjalan. */
export function listShortGreetings(
  languages: readonly RegionalLanguage[] = REGIONAL_LANGUAGES,
): ShortGreeting[] {
  return languages.map(toShortGreeting);
}

/** Sapaan yang bergantian di gelembung Nusa pada hero, sesuai urutan HERO_GREETING_CODES. */
export function listHeroGreetings(
  languages: readonly RegionalLanguage[] = REGIONAL_LANGUAGES,
): ShortGreeting[] {
  return HERO_GREETING_CODES.flatMap((code) => {
    const language = languages.find((item) => item.code === code);
    return language ? [toShortGreeting(language)] : [];
  });
}
