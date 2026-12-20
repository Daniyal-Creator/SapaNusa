import { compareTranscript, toNormalizedWords } from "@/lib/speech/compare";

export type ImitationAttempt = {
  correctSentence: string;
  /** Kata dalam Contoh Benar yang tadinya salah diucapkan pelajar. */
  focusWords: string[];
  transcript: string;
};

export type ImitationResult = {
  passed: boolean;
  missedFocusWords: string[];
  score: number;
};

// Tiruan lolos bila kata yang tadinya salah sudah benar dan aturan 80% Soal Ucapan juga terpenuhi (ADR 0008).
export function checkImitation({
  correctSentence,
  focusWords,
  transcript,
}: ImitationAttempt): ImitationResult {
  const comparison = compareTranscript(correctSentence, transcript);
  const sentenceWords = new Set<string>();
  const heardWords = new Set<string>();
  for (const { word, isCorrect } of comparison.words) {
    const normalizedWord = toNormalizedWords(word).join("");
    sentenceWords.add(normalizedWord);
    if (isCorrect) heardWords.add(normalizedWord);
  }

  // Kata fokus yang tidak ada di Contoh Benar adalah kekeliruan AI, jadi tidak boleh membuat tiruan mustahil lolos.
  const missedFocusWords = focusWords.filter((focusWord) =>
    toNormalizedWords(focusWord).some(
      (word) => sentenceWords.has(word) && !heardWords.has(word),
    ),
  );

  return {
    passed: comparison.passed && missedFocusWords.length === 0,
    missedFocusWords,
    score: comparison.score,
  };
}
