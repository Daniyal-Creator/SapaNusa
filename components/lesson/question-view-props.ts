import type { AnswerDraft } from "@/lib/lesson/check-answer";
import type { LanguageCode } from "@/lib/languages";

// Hasil pemeriksaan jawaban. Null selama soal masih dijawab.
export type QuestionFeedback = { isCorrect: boolean } | null;

export type QuestionViewProps<TQuestion> = {
  question: TQuestion;
  languageCode: LanguageCode;
  draft: AnswerDraft;
  onDraftChange: (draft: AnswerDraft) => void;
  feedback: QuestionFeedback;
};
