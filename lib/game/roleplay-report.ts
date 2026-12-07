import type { Correction, MistakeType } from "@/lib/tutor/correction";

const PERFECT_SCORE = 100;
const MIN_SUBSCORE = 40;
const PENALTY_PER_MISTAKE = 12;

export type ReportScores = {
  overall: number;
  pronunciation: number;
  vocabulary: number;
  politeness: number;
};

// Tata bahasa digabung ke Kosakata karena sub-skor yang ditampilkan hanya tiga (spec: Pelafalan, Kosakata, Tingkat Tutur).
const SUBSCORE_BY_TYPE: Record<MistakeType, "vocabulary" | "politeness"> = {
  vocabulary: "vocabulary",
  grammar: "vocabulary",
  politeness: "politeness",
};

export function countMistakes(sentences: Correction[]): number {
  return sentences.reduce(
    (total, sentence) => total + sentence.mistakes.length,
    0,
  );
}

function subscore(mistakeCount: number): number {
  return Math.max(
    MIN_SUBSCORE,
    PERFECT_SCORE - mistakeCount * PENALTY_PER_MISTAKE,
  );
}

// Tanpa kalimat tidak ada yang bisa dinilai, jadi semua skor 0.
export function scoreReport(
  sentences: Correction[],
  pronunciationScore: number,
): ReportScores {
  if (sentences.length === 0) {
    return { overall: 0, pronunciation: 0, vocabulary: 0, politeness: 0 };
  }

  const counts = { vocabulary: 0, politeness: 0 };
  for (const { mistakes } of sentences) {
    for (const { type } of mistakes) counts[SUBSCORE_BY_TYPE[type]] += 1;
  }

  const vocabulary = subscore(counts.vocabulary);
  const politeness = subscore(counts.politeness);
  return {
    overall: Math.round((pronunciationScore + vocabulary + politeness) / 3),
    pronunciation: pronunciationScore,
    vocabulary,
    politeness,
  };
}

export type SentencePart = { text: string; isMistake: boolean };

const WORD_OR_GAP = /([\p{L}']+)|([^\p{L}']+)/gu;

// Memecah kalimat menjadi potongan kata dan jeda agar kata yang salah bisa ditandai tanpa mengubah tanda bacanya.
export function splitMistakeParts(
  sentence: string,
  mistakeWords: string[],
): SentencePart[] {
  const wrong = new Set(mistakeWords.map((word) => word.toLowerCase()));
  return Array.from(sentence.matchAll(WORD_OR_GAP), ([part, word]) => ({
    text: part,
    isMistake: word !== undefined && wrong.has(word.toLowerCase()),
  }));
}
