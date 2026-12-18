import { describe, expect, it } from "vitest";
import {
  buildDemoRecap,
  createDemoDuel,
  getDemoOutcome,
  pickBotOption,
  planDemoBotAnswer,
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

function randomFrom(...values: number[]) {
  let nextIndex = 0;
  return () => values[nextIndex++ % values.length];
}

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

describe("planDemoBotAnswer", () => {
  it("kadang tidak menjawab sama sekali", () => {
    expect(planDemoBotAnswer(randomFrom(0.05))).toEqual({ kind: "timeout" });
  });

  it.each([0.1, 0.4, 0.75, 0.999])(
    "menjawab di antara detik ke-2 dan ke-8 (acak %f)",
    (value) => {
      const plan = planDemoBotAnswer(randomFrom(0.5, value, 0, 0));
      expect(plan.kind).toBe("answer");
      if (plan.kind !== "answer") return;
      expect(plan.delayMs).toBeGreaterThanOrEqual(2_000);
      expect(plan.delayMs).toBeLessThanOrEqual(8_000);
    },
  );

  it("benar sekitar 65 sampai 75 persen", () => {
    const atLowestAccuracy = (draw: number) =>
      planDemoBotAnswer(randomFrom(0.5, 0.5, 0, draw));
    const atHighestAccuracy = (draw: number) =>
      planDemoBotAnswer(randomFrom(0.5, 0.5, 0.999, draw));

    expect(atLowestAccuracy(0.64)).toMatchObject({ isCorrect: true });
    expect(atLowestAccuracy(0.66)).toMatchObject({ isCorrect: false });
    expect(atHighestAccuracy(0.74)).toMatchObject({ isCorrect: true });
    expect(atHighestAccuracy(0.76)).toMatchObject({ isCorrect: false });
  });
});

describe("buildDemoRecap", () => {
  it("merekap tiap ronde dengan arti yang benar dan hasil pemain", () => {
    const firstRound = answer(answer(createDemoDuel(), "player", 1), "nusa", 0);
    const secondRound = reduceDemoDuel(
      firstRound,
      { type: "next-round" },
      QUESTIONS,
    );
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

    expect(buildDemoRecap(QUESTIONS, finished.history)).toEqual([
      { prompt: "mauliate", meaning: "terima kasih", isPlayerCorrect: true },
      { prompt: "mauliate", meaning: "terima kasih", isPlayerCorrect: false },
    ]);
  });
});
