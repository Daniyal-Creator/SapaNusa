import type { Answer, Question, TapQuestion } from "@/lib/validators/question";

// Jawaban yang sedang disusun pemain: opsi untuk pilihan ganda dan isi kalimat, urutan potongan untuk susun kata.
export type AnswerDraft = {
  optionIndex: number | null;
  pieceIndexes: number[];
};

export const EMPTY_DRAFT: AnswerDraft = { optionIndex: null, pieceIndexes: [] };

export function draftToAnswer(
  question: TapQuestion,
  draft: AnswerDraft,
): Answer | null {
  switch (question.type) {
    case "multiple_choice":
    case "fill_blank":
      return draft.optionIndex === null
        ? null
        : { optionIndex: draft.optionIndex };
    case "arrange":
      return draft.pieceIndexes.length === 0
        ? null
        : {
            words: draft.pieceIndexes.map(
              (pieceIndex) => question.payload.pieces[pieceIndex],
            ),
          };
  }
}

export function checkAnswer(question: TapQuestion, answer: Answer): boolean {
  switch (question.type) {
    case "multiple_choice":
    case "fill_blank":
      return (
        "optionIndex" in answer &&
        answer.optionIndex === question.answer.optionIndex
      );
    case "arrange":
      return (
        "words" in answer &&
        answer.words.length === question.answer.words.length &&
        answer.words.every(
          (word, index) => word === question.answer.words[index],
        )
      );
  }
}

// Teks jawaban benar untuk umpan balik: opsi yang tepat, atau kalimat utuh.
export function describeCorrectAnswer(question: Question): string {
  switch (question.type) {
    case "multiple_choice":
      return question.payload.options[question.answer.optionIndex];
    case "fill_blank": {
      const { before, after, options } = question.payload;
      return [before, options[question.answer.optionIndex], after]
        .filter(Boolean)
        .join(" ");
    }
    case "arrange":
      return question.answer.words.join(" ");
    case "speak":
      return question.prompt;
  }
}
