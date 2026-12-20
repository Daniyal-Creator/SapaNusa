import { describe, expect, it } from "vitest";
import { buildGuideInstructions } from "@/lib/ai/prompts";

const CONTEXT = {
  languageCode: "jv",
  level: 2,
  nickname: "Daniyal",
  topic: "Sarapan",
  task: "Ceritakan sarapanmu tadi pagi kepada simbah.",
} as const;

describe("buildGuideInstructions", () => {
  it("describes Nusa as a guide who uses the learner's nickname and Level", () => {
    const instructions = buildGuideInstructions({
      ...CONTEXT,
      turn: "opening",
    });

    expect(instructions).toContain("Nusa");
    expect(instructions).toContain("Daniyal");
    expect(instructions).toContain("Level 2");
    expect(instructions).toContain("Bahasa Jawa");
    expect(instructions).toContain("Sarapan");
  });

  it("keeps explanations in Indonesian and the material in the regional language", () => {
    const instructions = buildGuideInstructions({ ...CONTEXT, turn: "answer" });

    expect(instructions).toMatch(/penjelasan.*Bahasa Indonesia/);
    expect(instructions).toMatch(/Bahasa Jawa hanya untuk.*Contoh Benar/);
  });

  it("asks for a verdict and at most two spoken mistakes when judging an answer", () => {
    const instructions = buildGuideInstructions({ ...CONTEXT, turn: "answer" });

    expect(instructions).toContain(CONTEXT.task);
    expect(instructions).toContain("paling banyak dua");
    expect(instructions).toContain("too-short");
    expect(instructions).toContain("off-topic");
  });

  it("keeps the Correct Example to one short sentence so it is easy to repeat", () => {
    const instructions = buildGuideInstructions({ ...CONTEXT, turn: "answer" });

    expect(instructions).toMatch(
      /satu kalimat pendek \(paling banyak 12 kata\)/,
    );
  });

  it("asks for a new Tugas Bicara when opening or moving on", () => {
    for (const turn of ["opening", "next-task"] as const) {
      expect(buildGuideInstructions({ ...CONTEXT, turn })).toContain(
        "Tugas Bicara baru",
      );
    }
  });

  it("praises after a passed task and encourages after giving up", () => {
    expect(
      buildGuideInstructions({
        ...CONTEXT,
        turn: "next-task",
        previousOutcome: "passed",
      }),
    ).toMatch(/Puji[^\n]*jangan pakai kata tirukan/);
    expect(
      buildGuideInstructions({
        ...CONTEXT,
        turn: "next-task",
        previousOutcome: "gave-up",
      }),
    ).toContain("Semangati");
  });

  it("says goodbye without a new task when closing", () => {
    const instructions = buildGuideInstructions({
      ...CONTEXT,
      turn: "closing",
    });

    expect(instructions).toContain("Tutup sesi");
    expect(instructions).not.toContain("Tugas Bicara baru");
  });
});
