import { describe, expect, it } from "vitest";
import {
  createDemoDuel,
  getDemoOutcome,
  pickBotOption,
  reduceDemoDuel,
  scoreDemoAnswer,
  type DemoDuelState,
} from "@/lib/game/demo-duel";
import type { DemoQuestion } from "@/lib/game/demo-questions";

const QUESTION: DemoQuestion = {
  prompt: "mauliate",
  kind: "word",
  options: ["air", "terima kasih", "rumah"],
  correctOptionIndex: 1,
};
const QUESTIONS = [QUESTION, QUESTION];

function answer(
  state: DemoDuelState,
  contestant: "player" | "nusa",
  optionIndex: number,
  elapsedMs = 2_000,
) {
  return reduceDemoDuel(
    state,
    { type: "answer", contestant, optionIndex, elapsedMs },
    QUESTIONS,
  );
}

describe("scoreDemoAnswer", () => {
  it("memberi bonus lebih besar untuk jawaban yang lebih cepat", () => {
    expect(scoreDemoAnswer(true, 0)).toBe(100);
    expect(scoreDemoAnswer(true, 5_000)).toBe(75);
    expect(scoreDemoAnswer(true, 10_000)).toBe(50);
  });

  it("tidak memberi poin untuk jawaban salah", () => {
    expect(scoreDemoAnswer(false, 0)).toBe(0);
  });
});

describe("reduceDemoDuel", () => {
  it("menunggu kedua pihak menjawab sebelum membuka jawaban", () => {
    const afterPlayer = answer(createDemoDuel(), "player", 1);
    expect(afterPlayer.phase).toBe("answering");
    expect(afterPlayer.scores.player).toBeGreaterThan(0);

    const afterNusa = answer(afterPlayer, "nusa", 0);
    expect(afterNusa.phase).toBe("reveal");
    expect(afterNusa.scores.nusa).toBe(0);
  });

  it("mengabaikan jawaban kedua dari pihak yang sama", () => {
    const first = answer(createDemoDuel(), "player", 0);
    expect(answer(first, "player", 1)).toBe(first);
  });

  it("membuka jawaban saat waktu habis", () => {
    const state = reduceDemoDuel(
      createDemoDuel(),
      { type: "timeout" },
      QUESTIONS,
    );
    expect(state.phase).toBe("reveal");
  });

  it("lanjut ke soal berikutnya lalu selesai setelah soal terakhir", () => {
    const revealed = reduceDemoDuel(
      createDemoDuel(),
      { type: "timeout" },
      QUESTIONS,
    );
    const secondRound = reduceDemoDuel(
      revealed,
      { type: "next-round" },
      QUESTIONS,
    );
    expect(secondRound).toMatchObject({
      phase: "answering",
      roundIndex: 1,
      choices: { player: null, nusa: null },
    });

    const lastReveal = reduceDemoDuel(
      secondRound,
      { type: "timeout" },
      QUESTIONS,
    );
    const finished = reduceDemoDuel(
      lastReveal,
      { type: "next-round" },
      QUESTIONS,
    );
    expect(finished.phase).toBe("finished");
  });
});

describe("getDemoOutcome", () => {
  it("menentukan menang, kalah, atau seri dari skor", () => {
    expect(getDemoOutcome({ player: 150, nusa: 90 })).toBe("win");
    expect(getDemoOutcome({ player: 50, nusa: 90 })).toBe("lose");
    expect(getDemoOutcome({ player: 90, nusa: 90 })).toBe("draw");
  });
});

describe("pickBotOption", () => {
  it("memilih jawaban benar bila rencananya benar", () => {
    expect(pickBotOption(QUESTION, true, () => 0)).toBe(1);
  });

  it("memilih salah satu jawaban salah bila rencananya salah", () => {
    expect(pickBotOption(QUESTION, false, () => 0)).toBe(0);
    expect(pickBotOption(QUESTION, false, () => 0.99)).toBe(2);
  });
});
