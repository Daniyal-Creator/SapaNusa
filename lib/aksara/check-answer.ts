import type { AnswerDraft } from "@/lib/lesson/check-answer";
import type { AksaraQuestion } from "./types";

export type AksaraDraft = AnswerDraft & {
  /** Teks tiap tombol keyboard yang ditekan, berurutan; satu entri dihapus per ketukan hapus. */
  typed: string[];
};

export const EMPTY_AKSARA_DRAFT: AksaraDraft = {
  optionIndex: null,
  typed: [],
  pieceIndexes: [],
};

const WHITESPACE = /\s+/g;

// Aksara Jawa dan Sunda ditulis tanpa spasi antarkata, jadi spasi dari papan ketik tidak ikut dinilai.
function normalizeAksara(text: string) {
  return text.replace(WHITESPACE, "").normalize("NFC");
}

export function joinTyped(typed: string[]) {
  return typed.join("");
}

export function isAksaraDraftReady(
  question: AksaraQuestion,
  draft: AksaraDraft,
) {
  switch (question.type) {
    case "recognize":
    case "pick":
      return draft.optionIndex !== null;
    case "write":
      return normalizeAksara(joinTyped(draft.typed)).length > 0;
    case "arrange":
      return draft.pieceIndexes.length === question.pieces.length;
  }
}

export function checkAksaraAnswer(
  question: AksaraQuestion,
  draft: AksaraDraft,
) {
  switch (question.type) {
    case "recognize":
    case "pick":
      return draft.optionIndex === question.answerIndex;
    case "write":
      return (
        normalizeAksara(joinTyped(draft.typed)) ===
        normalizeAksara(question.answer)
      );
    case "arrange":
      return (
        normalizeAksara(
          draft.pieceIndexes.map((index) => question.pieces[index]).join(""),
        ) === normalizeAksara(question.answer)
      );
  }
}

export function describeAksaraAnswer(question: AksaraQuestion) {
  switch (question.type) {
    case "recognize":
    case "pick":
      return question.options[question.answerIndex];
    case "write":
    case "arrange":
      return question.answer;
  }
}
