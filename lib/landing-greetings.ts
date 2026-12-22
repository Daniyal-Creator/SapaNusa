import {
  REGIONAL_LANGUAGES,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";

export type ShortGreeting = {
  code: string;
  languageName: string;
  phrase: string;
};

// Bahasa yang punya pin di peta mini hero. Yang pertama aktif saat halaman dibuka.
const HERO_GREETING_CODES = ["jv", "su"] as const;

export type HeroLanguageCode = (typeof HERO_GREETING_CODES)[number];

export type HeroGreeting = ShortGreeting & { code: HeroLanguageCode };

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

/** Sapaan untuk pin di peta mini hero, sesuai urutan HERO_GREETING_CODES. */
export function listHeroGreetings(
  languages: readonly RegionalLanguage[] = REGIONAL_LANGUAGES,
): HeroGreeting[] {
  return HERO_GREETING_CODES.flatMap((code) => {
    const language = languages.find((item) => item.code === code);
    return language ? [{ ...toShortGreeting(language), code }] : [];
  });
}
