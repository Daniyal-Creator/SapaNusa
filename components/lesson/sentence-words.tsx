import type { LanguageCode } from "@/lib/languages";
import type { WordComparison } from "@/lib/speech/compare";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson.speaking;

type SentenceWordsProps = {
  sentence: string;
  languageCode: LanguageCode;
  // Hasil pembandingan; null sebelum ucapan diperiksa.
  words: WordComparison[] | null;
};

function getWordClasses(isCorrect: boolean | null) {
  if (isCorrect === null) return "border-highlight text-heading";
  return isCorrect
    ? "border-success text-success"
    : "border-danger text-danger";
}

export function SentenceWords({
  sentence,
  languageCode,
  words,
}: SentenceWordsProps) {
  const items =
    words ??
    sentence
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({ word, isCorrect: null }));

  return (
    <p
      lang={languageCode}
      className="flex flex-wrap gap-x-2 gap-y-1 text-2xl leading-snug font-extrabold lg:text-3xl"
    >
      {items.map(({ word, isCorrect }, index) => (
        <span
          key={index}
          className={`border-b-[3px] pb-px ${getWordClasses(isCorrect)}`}
        >
          {word}
          {isCorrect !== null && (
            <span className="sr-only">
              {isCorrect ? text.wordCorrect : text.wordWrong}
            </span>
          )}
        </span>
      ))}
    </p>
  );
}
