import { describe, expect, it } from "vitest";
import { questionSchema } from "@/lib/validators/question";

const multipleChoice = {
  id: "q1",
  type: "multiple_choice",
  prompt: "Wilujeng enjing",
  payload: {
    direction: "to-indonesian",
    options: ["Selamat pagi", "Selamat malam", "Terima kasih", "Permisi"],
  },
  answer: { optionIndex: 0 },
};

const arrange = {
  id: "q2",
  type: "arrange",
  prompt: "Nama saya Arya",
  payload: { pieces: ["abdi", "Arya", "Nami"] },
  answer: { words: ["Nami", "abdi", "Arya"] },
};

const fillBlank = {
  id: "q3",
  type: "fill_blank",
  prompt: "Saya dari Bandung",
  payload: {
    before: "Abdi",
    after: "Bandung",
    options: ["ti", "di", "ka", "jeung"],
  },
  answer: { optionIndex: 0 },
};

const speak = {
  id: "q4",
  type: "speak",
  prompt: "Nami abdi Arya",
  payload: { translation: "Nama saya Arya" },
  answer: null,
};

function isValid(question: unknown) {
  return questionSchema.safeParse(question).success;
}

describe("questionSchema", () => {
  it.each([
    ["multiple choice", multipleChoice],
    ["arrange", arrange],
    ["fill blank", fillBlank],
    ["speak", speak],
  ])("accepts a valid %s question", (_name, question) => {
    expect(isValid(question)).toBe(true);
  });

  it("rejects a multiple choice question without four options", () => {
    const threeOptions = {
      ...multipleChoice,
      payload: { ...multipleChoice.payload, options: ["a", "b", "c"] },
    };

    expect(isValid(threeOptions)).toBe(false);
  });

  it("rejects repeated options", () => {
    const repeated = {
      ...multipleChoice,
      payload: { ...multipleChoice.payload, options: ["a", "a", "b", "c"] },
    };

    expect(isValid(repeated)).toBe(false);
  });

  it.each([-1, 4, 1.5])("rejects the answer index %s", (optionIndex) => {
    expect(isValid({ ...multipleChoice, answer: { optionIndex } })).toBe(false);
  });

  it("rejects an arrange answer that is not built from the pieces", () => {
    const foreignWord = {
      ...arrange,
      answer: { words: ["Nami", "abdi", "Budi"] },
    };

    expect(isValid(foreignWord)).toBe(false);
  });

  it("rejects an arrange question with a single piece", () => {
    const single = {
      ...arrange,
      payload: { pieces: ["Nami"] },
      answer: { words: ["Nami"] },
    };

    expect(isValid(single)).toBe(false);
  });

  it("rejects a fill blank sentence that is only the blank", () => {
    const onlyBlank = {
      ...fillBlank,
      payload: { ...fillBlank.payload, before: "", after: "" },
    };

    expect(isValid(onlyBlank)).toBe(false);
  });

  it("rejects a speak question without a translation or with a stored answer", () => {
    expect(isValid({ ...speak, payload: {} })).toBe(false);
    expect(isValid({ ...speak, answer: { sentence: "Nami abdi Arya" } })).toBe(
      false,
    );
  });

  it("rejects a question type it does not know", () => {
    expect(isValid({ ...multipleChoice, type: "pronounce" })).toBe(false);
  });
});
