// Persentase dihitung dengan bilangan bulat supaya tepat di ambang 80% tidak terganggu pembulatan desimal.
const MIN_WORD_SIMILARITY_PERCENT = 80;
const MIN_CORRECT_WORDS_PERCENT = 80;
const PERCENT = 100;

export type WordComparison = {
  word: string;
  isCorrect: boolean;
};

export type SpeechComparison = {
  words: WordComparison[];
  score: number;
  passed: boolean;
};

// Huruf kecil, tanpa aksen dan tanda baca: "Gedé," dan "gede" dianggap sama.
function normalizeWord(word: string): string {
  return word
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function splitWords(text: string): string[] {
  return text.split(/\s+/).filter((word) => normalizeWord(word) !== "");
}

export function toNormalizedWords(text: string): string[] {
  return splitWords(text).map(normalizeWord);
}

function getEditDistance(first: string, second: string): number {
  let previousRow = Array.from({ length: second.length + 1 }, (_, i) => i);

  for (let firstIndex = 1; firstIndex <= first.length; firstIndex += 1) {
    const row = [firstIndex];

    for (let secondIndex = 1; secondIndex <= second.length; secondIndex += 1) {
      const substitutionCost =
        first[firstIndex - 1] === second[secondIndex - 1] ? 0 : 1;
      row.push(
        Math.min(
          previousRow[secondIndex] + 1,
          row[secondIndex - 1] + 1,
          previousRow[secondIndex - 1] + substitutionCost,
        ),
      );
    }
    previousRow = row;
  }
  return previousRow[second.length];
}

function isSimilarWord(first: string, second: string): boolean {
  const longestLength = Math.max(first.length, second.length);
  const matchingLetters = longestLength - getEditDistance(first, second);

  return (
    matchingLetters * PERCENT >= MIN_WORD_SIMILARITY_PERCENT * longestLength
  );
}

type WordMatch = {
  targetCount: number;
  heardIndex: number;
  heardCount: number;
};

// Whisper kadang menggabung dua kata ("Kulasampun") atau memecah satu kata, jadi keduanya ikut dicoba.
function findMatch(
  targetWords: string[],
  targetIndex: number,
  heardWords: string[],
  fromIndex: number,
): WordMatch | null {
  const word = targetWords[targetIndex];
  const nextWord = targetWords[targetIndex + 1];
  for (let index = fromIndex; index < heardWords.length; index += 1) {
    const heardWord = heardWords[index];
    const nextHeardWord = heardWords[index + 1];
    if (isSimilarWord(word, heardWord)) {
      return { targetCount: 1, heardIndex: index, heardCount: 1 };
    }
    if (nextWord !== undefined && isSimilarWord(word + nextWord, heardWord)) {
      return { targetCount: 2, heardIndex: index, heardCount: 1 };
    }
    if (
      nextHeardWord !== undefined &&
      isSimilarWord(word, heardWord + nextHeardWord)
    ) {
      return { targetCount: 1, heardIndex: index, heardCount: 2 };
    }
  }
  return null;
}

// Kata target dicocokkan berurutan: kata yang hilang tidak menggeser kata sesudahnya, kata tambahan diabaikan.
export function compareTranscript(
  target: string,
  transcript: string,
): SpeechComparison {
  const heardWords = toNormalizedWords(transcript);
  const targetWords = splitWords(target);
  const normalizedTargetWords = targetWords.map(normalizeWord);
  const isCorrect = targetWords.map(() => false);
  let nextHeardIndex = 0;

  for (let targetIndex = 0; targetIndex < targetWords.length;) {
    const match = findMatch(
      normalizedTargetWords,
      targetIndex,
      heardWords,
      nextHeardIndex,
    );
    if (!match) {
      targetIndex += 1;
      continue;
    }
    isCorrect.fill(true, targetIndex, targetIndex + match.targetCount);
    nextHeardIndex = match.heardIndex + match.heardCount;
    targetIndex += match.targetCount;
  }

  const words = targetWords.map((word, index) => ({
    word,
    isCorrect: isCorrect[index],
  }));
  const correctCount = words.filter(({ isCorrect }) => isCorrect).length;

  return {
    words,
    score:
      words.length === 0
        ? 0
        : Math.round((correctCount * PERCENT) / words.length),
    passed:
      words.length > 0 &&
      correctCount * PERCENT >= MIN_CORRECT_WORDS_PERCENT * words.length,
  };
}
