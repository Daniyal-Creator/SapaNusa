import { describe, expect, it } from "vitest";
import { ANSWER_SOUNDS, getAnswerOutcome } from "@/lib/sound/answer-sound";

describe("getAnswerOutcome", () => {
  it("memetakan jawaban benar dan salah ke efek suaranya", () => {
    expect(getAnswerOutcome(true)).toBe("correct");
    expect(getAnswerOutcome(false)).toBe("wrong");
  });

  it("tidak memutar apa pun sebelum jawaban dinilai", () => {
    expect(getAnswerOutcome(null)).toBeNull();
  });
});

describe("ANSWER_SOUNDS", () => {
  it("menutup fanfar benar dengan akor yang lebih tinggi dari nada pembukanya", () => {
    const [opening] = ANSWER_SOUNDS.correct.tones;
    const highestChordNote = Math.max(
      ...ANSWER_SOUNDS.correct.tones
        .filter((tone) => tone.startSeconds > opening.startSeconds)
        .map((tone) => tone.frequencyHz),
    );
    expect(highestChordNote).toBeGreaterThan(opening.frequencyHz);
  });

  it("membuat akor salah turun dan merosot di akhir", () => {
    const sawTones = ANSWER_SOUNDS.wrong.tones.filter(
      (tone) => tone.wave === "sawtooth",
    );
    const [firstRoot] = sawTones;
    const finalRoot = sawTones[sawTones.length - 3];
    expect(finalRoot.frequencyHz).toBeLessThan(firstRoot.frequencyHz);
    expect(finalRoot.endFrequencyHz).toBeLessThan(finalRoot.frequencyHz);
  });
});
