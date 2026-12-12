import { VOCABULARY } from "@/lib/db/fixtures";
import {
  REGIONAL_LANGUAGES,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import { shuffle, type RandomSource } from "./random";

export const DEMO_QUESTION_COUNT = 3;
const WRONG_OPTION_COUNT = 2;

type DemoEntryKind = "word" | "phrase";

export type DemoEntry = {
  text: string;
  meaning: string;
  kind: DemoEntryKind;
};

export type DemoQuestion = {
  prompt: string;
  kind: DemoEntryKind;
  options: string[];
  correctOptionIndex: number;
};

// Bahasa yang di peta baru punya dua contoh kalimat berbeda diberi satu kata dasar supaya demo tetap tiga soal.
const EXTRA_DEMO_WORDS: Record<string, DemoEntry[]> = {
  ace: [{ text: "teurimong geunaseh", meaning: "terima kasih", kind: "word" }],
  btk: [{ text: "mauliate", meaning: "terima kasih", kind: "word" }],
  ljp: [{ text: "nyak", meaning: "saya", kind: "word" }],
  sas: [{ text: "tampiasih", meaning: "terima kasih", kind: "word" }],
  ntt: [{ text: "sonde", meaning: "tidak", kind: "word" }],
  bjn: [{ text: "ulun", meaning: "saya", kind: "word" }],
  dyk: [{ text: "bahalap", meaning: "baik", kind: "word" }],
};

function toPhrase(text: string, meaning: string): DemoEntry {
  return { text, meaning, kind: "phrase" };
}

export function getDemoEntries(language: RegionalLanguage): DemoEntry[] {
  const phrases = [
    toPhrase(language.greeting, language.meaning),
    ...language.cities.map((city) => toPhrase(city.greeting, city.meaning)),
  ];
  const uniquePhrases = phrases.filter(
    (phrase, index) =>
      phrases.findIndex((other) => other.text === phrase.text) === index,
  );
  return [...uniquePhrases, ...(EXTRA_DEMO_WORDS[language.code] ?? [])];
}

// Pilihan salah diambil dari jenis yang sama (kata dengan kata, kalimat dengan kalimat) agar panjangnya tidak membocorkan jawaban.
function getMeaningPool(kind: DemoEntryKind): string[] {
  const languageEntries = REGIONAL_LANGUAGES.flatMap(getDemoEntries);
  const vocabularyMeanings =
    kind === "word"
      ? Object.values(VOCABULARY).flatMap((entries) =>
          entries.map((entry) => entry.indonesianMeaning),
        )
      : [];
  const meanings = [
    ...languageEntries
      .filter((entry) => entry.kind === kind)
      .map((entry) => entry.meaning),
    ...vocabularyMeanings,
  ];
  return [...new Set(meanings)];
}

function buildDemoQuestion(
  entry: DemoEntry,
  random: RandomSource,
): DemoQuestion {
  const wrongMeanings = shuffle(
    getMeaningPool(entry.kind).filter((meaning) => meaning !== entry.meaning),
    random,
  ).slice(0, WRONG_OPTION_COUNT);
  const options = shuffle([entry.meaning, ...wrongMeanings], random);

  return {
    prompt: entry.text,
    kind: entry.kind,
    options,
    correctOptionIndex: options.indexOf(entry.meaning),
  };
}

export function buildDemoQuestions(
  language: RegionalLanguage,
  random: RandomSource,
): DemoQuestion[] {
  const entries = getDemoEntries(language);
  if (entries.length < DEMO_QUESTION_COUNT) {
    throw new Error(
      `Bahasa ${language.name} baru punya ${entries.length} contoh, padahal demo butuh ${DEMO_QUESTION_COUNT}.`,
    );
  }
  return shuffle(entries, random)
    .slice(0, DEMO_QUESTION_COUNT)
    .map((entry) => buildDemoQuestion(entry, random));
}
