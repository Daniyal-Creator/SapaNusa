import { describe, expect, it } from "vitest";
import {
  getAnswerReveal,
  getLevelBarProgress,
  getRecapCounts,
  getRecapPrompt,
  RECAP_BLANK,
} from "@/lib/lesson/lesson-recap";
import type { Question } from "@/lib/validators/question";

const GREETING_OPTIONS = [
  "Selamat malam",
  "Selamat pagi",
  "Terima kasih",
  "Permisi",
];

const multipleChoice: Question = {
  id: "q1",
  type: "multiple_choice",
  prompt: "Wilujeng enjing",
  payload: {
    direction: "to-indonesian",
    options: GREETING_OPTIONS,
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

const speak: Question = {
  id: "q4",
  type: "speak",
  prompt: "Hatur nuhun",
  payload: { translation: "Terima kasih" },
  answer: null,
};

describe("getRecapCounts", () => {
  it("counts correct and wrong answers", () => {
    expect(getRecapCounts([true, false, true, false, false])).toEqual({
      correctCount: 2,
      wrongCount: 3,
    });
  });

  it("returns zero counts for an empty session", () => {
    expect(getRecapCounts([])).toEqual({ correctCount: 0, wrongCount: 0 });
  });
});

describe("getLevelBarProgress", () => {
  it("fills the bar from the old XP within the same level", () => {
    expect(getLevelBarProgress(20, 30)).toEqual({
      level: 1,
      xpIntoLevel: 50,
      xpForNextLevel: 100,
      startPercent: 20,
      endPercent: 50,
      isLevelUp: false,
    });
  });

  it("starts from empty after a level up", () => {
    const progress = getLevelBarProgress(90, 30);

    expect(progress.isLevelUp).toBe(true);
    expect(progress.level).toBe(2);
    expect(progress.startPercent).toBe(0);
    expect(progress.endPercent).toBe(Math.round((20 / 150) * 100));
  });

  it("keeps the bar still when no XP is earned", () => {
    const progress = getLevelBarProgress(40, 0);

    expect(progress.startPercent).toBe(progress.endPercent);
    expect(progress.isLevelUp).toBe(false);
  });
});

describe("getRecapPrompt", () => {
  it("shows the question text without revealing the spoken sentence", () => {
    expect(getRecapPrompt(multipleChoice)).toBe("Wilujeng enjing");
    expect(getRecapPrompt(arrange)).toBe("Nama saya Arya");
    expect(getRecapPrompt(fillBlank)).toBe(`Abdi ${RECAP_BLANK} Bandung`);
    expect(getRecapPrompt(speak)).toBe("Terima kasih");
  });
});

describe("getAnswerReveal", () => {
  it("reveals options with the correct index for option questions", () => {
    expect(getAnswerReveal(multipleChoice)).toEqual({
      kind: "options",
      options: GREETING_OPTIONS,
      correctIndex: 1,
    });
    expect(getAnswerReveal(fillBlank)).toMatchObject({ correctIndex: 1 });
  });

  it("reveals the correct sentence for arrange and speak questions", () => {
    expect(getAnswerReveal(arrange)).toEqual({
      kind: "sentence",
      sentence: "Nami abdi Arya",
    });
    expect(getAnswerReveal(speak)).toEqual({
      kind: "sentence",
      sentence: "Hatur nuhun",
    });
  });
});
