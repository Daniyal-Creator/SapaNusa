import type { VocabularyEntry } from "@/lib/db/vocabulary";
import { ROUND_COUNT } from "./duel";
import { shuffle, type RandomSource } from "./random";

const WRONG_OPTION_COUNT = 3;
const TO_REGIONAL_PROBABILITY = 0.5;

type QuestionDirection = "to-regional" | "to-indonesian";

export type DuelQuestion = {
  entry: VocabularyEntry;
  direction: QuestionDirection;
  options: string[];
  correctOptionIndex: number;
};

export function getPromptWord({ entry, direction }: DuelQuestion): string {
  return direction === "to-regional" ? entry.indonesianMeaning : entry.word;
}

function getAnswerWord(
  entry: VocabularyEntry,
  direction: QuestionDirection,
): string {
  return direction === "to-regional" ? entry.word : entry.indonesianMeaning;
}

function buildQuestion(
  entry: VocabularyEntry,
  vocabulary: VocabularyEntry[],
  random: RandomSource,
): DuelQuestion {
  const direction =
    random() < TO_REGIONAL_PROBABILITY ? "to-regional" : "to-indonesian";
  const wrongEntries = shuffle(
    vocabulary.filter((other) => other !== entry),
    random,
  ).slice(0, WRONG_OPTION_COUNT);
  const choices = shuffle([entry, ...wrongEntries], random);

  return {
    entry,
    direction,
    options: choices.map((choice) => getAnswerWord(choice, direction)),
    correctOptionIndex: choices.indexOf(entry),
  };
}

export function buildDuelQuestions(
  vocabulary: VocabularyEntry[],
  random: RandomSource,
): DuelQuestion[] {
  if (vocabulary.length < ROUND_COUNT) {
    throw new Error(
      `Kosakata hanya ${vocabulary.length} kata, padahal satu pertandingan butuh ${ROUND_COUNT}.`,
    );
  }

  return shuffle(vocabulary, random)
    .slice(0, ROUND_COUNT)
    .map((entry) => buildQuestion(entry, vocabulary, random));
}
