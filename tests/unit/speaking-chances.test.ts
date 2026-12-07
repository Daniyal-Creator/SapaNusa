import { describe, expect, it } from "vitest";
import {
  judgeSpeakingAttempt,
  SPEAKING_CHANCES,
} from "@/lib/lesson/speaking-chances";

describe("judgeSpeakingAttempt", () => {
  it("gives three chances per Soal Ucapan", () => {
    expect(SPEAKING_CHANCES).toBe(3);
  });

  it("lets the player retry after a failed attempt while chances remain", () => {
    expect(judgeSpeakingAttempt(3, false)).toEqual({
      outcome: "retry",
      chancesLeft: 2,
    });
    expect(judgeSpeakingAttempt(2, false)).toEqual({
      outcome: "retry",
      chancesLeft: 1,
    });
  });

  it("moves on without points when the last chance fails", () => {
    expect(judgeSpeakingAttempt(1, false)).toEqual({
      outcome: "exhausted",
      chancesLeft: 0,
    });
  });

  it("passes on any attempt, even the last one", () => {
    expect(judgeSpeakingAttempt(3, true).outcome).toBe("passed");
    expect(judgeSpeakingAttempt(1, true)).toEqual({
      outcome: "passed",
      chancesLeft: 0,
    });
  });
});
