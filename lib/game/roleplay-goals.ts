import type { RoleplayGoal } from "@/lib/db/roleplay-cards";
import { toNormalizedWords } from "@/lib/speech/compare";

// Frasa cocok bila semua katanya muncul berurutan, tanpa peduli huruf besar, aksen, dan tanda baca.
export function containsPhrase(text: string, phrase: string): boolean {
  const words = toNormalizedWords(text);
  const phraseWords = toNormalizedWords(phrase);
  if (phraseWords.length === 0) return false;

  return words.some((_, start) =>
    phraseWords.every((word, offset) => words[start + offset] === word),
  );
}

// Tujuan hanya tercentang dari ucapan pemain sendiri, bukan lawan bicaranya.
export function getCompletedGoals(
  goals: RoleplayGoal[],
  ownLines: string[],
): boolean[] {
  return goals.map(({ keyPhrase }) =>
    ownLines.some((line) => containsPhrase(line, keyPhrase)),
  );
}
