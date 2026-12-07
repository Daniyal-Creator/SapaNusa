import { describe, expect, it } from "vitest";
import {
  checkAnswer,
  describeCorrectAnswer,
  draftToAnswer,
  EMPTY_DRAFT,
} from "@/lib/lesson/check-answer";
import type { Question } from "@/lib/validators/question";

const multipleChoice: Question = {
  id: "q1",
  type: "multiple_choice",
  prompt: "Wilujeng enjing",
  payload: {
    direction: "to-indonesian",
    options: ["Selamat malam", "Selamat pagi", "Terima kasih", "Permisi"],
  },
  answer: { optionIndex: 1 },
};

const arrange: Question = {
  id: "q2",
  type: "arrange",
  prompt: "Nama saya Arya",
  payload: { pieces: ["abdi", "Arya", "Nami"] },
  answer: { words: ["Nami", "abdi", "Arya"] },
};

const fillBlank: Question = {
  id: "q3",
  type: "fill_blank",
  prompt: "Saya dari Bandung",
  payload: {
    before: "Abdi",
    after: "Bandung",
    options: ["di", "ti", "ka", "jeung"],
  },
  answer: { optionIndex: 1 },
};

describe("draftToAnswer", () => {
  it.each([multipleChoice, arrange, fillBlank])(
    "gives no answer for an empty draft of a $type question",
    (question) => {
      expect(draftToAnswer(question, EMPTY_DRAFT)).toBeNull();
    },
  );

  it("turns a chosen option into an answer", () => {
    const draft = { ...EMPTY_DRAFT, optionIndex: 2 };

    expect(draftToAnswer(multipleChoice, draft)).toEqual({ optionIndex: 2 });
    expect(draftToAnswer(fillBlank, draft)).toEqual({ optionIndex: 2 });
  });

  it("turns placed pieces into the words in the order they were placed", () => {
    const draft = { ...EMPTY_DRAFT, pieceIndexes: [2, 0] };

    expect(draftToAnswer(arrange, draft)).toEqual({ words: ["Nami", "abdi"] });
  });
});

describe("checkAnswer", () => {
  it("accepts only the right option", () => {
    expect(checkAnswer(multipleChoice, { optionIndex: 1 })).toBe(true);
    expect(checkAnswer(multipleChoice, { optionIndex: 0 })).toBe(false);
    expect(checkAnswer(fillBlank, { optionIndex: 1 })).toBe(true);
    expect(checkAnswer(fillBlank, { optionIndex: 3 })).toBe(false);
  });

  it("accepts an arranged sentence only in the right order and complete", () => {
    expect(checkAnswer(arrange, { words: ["Nami", "abdi", "Arya"] })).toBe(
      true,
    );
    expect(checkAnswer(arrange, { words: ["abdi", "Nami", "Arya"] })).toBe(
      false,
    );
    expect(checkAnswer(arrange, { words: ["Nami", "abdi"] })).toBe(false);
  });

  it("rejects an answer shaped for another question type", () => {
    expect(checkAnswer(arrange, { optionIndex: 0 })).toBe(false);
    expect(checkAnswer(multipleChoice, { words: ["Nami"] })).toBe(false);
  });
});

describe("describeCorrectAnswer", () => {
  it("shows the right option, or the whole sentence", () => {
    expect(describeCorrectAnswer(multipleChoice)).toBe("Selamat pagi");
    expect(describeCorrectAnswer(arrange)).toBe("Nami abdi Arya");
    expect(describeCorrectAnswer(fillBlank)).toBe("Abdi ti Bandung");
  });

  it("leaves no gap when the blank is at the end of the sentence", () => {
    const blankAtEnd: Question = {
      ...fillBlank,
      payload: { ...fillBlank.payload, before: "Abdi ti", after: "" },
      answer: { optionIndex: 0 },
    };

    expect(describeCorrectAnswer(blankAtEnd)).toBe("Abdi ti di");
  });
});
