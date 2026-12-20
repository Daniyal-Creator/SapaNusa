import { describe, expect, it } from "vitest";
import { getVoiceMouth } from "@/lib/nusa-face";
import { getPracticeMascot, getSummaryPose } from "@/lib/tutor/practice-mascot";

describe("getVoiceMouth", () => {
  it("keeps the expression's mouth while Nusa is quiet", () => {
    expect(getVoiceMouth("smile", 0.02)).toBe("smile");
  });

  it("opens the mouth while Nusa's voice is audible", () => {
    expect(getVoiceMouth("smile", 0.3)).toBe("talk");
  });

  it("rounds the mouth on loud syllables", () => {
    expect(getVoiceMouth("smile", 0.8)).toBe("o");
  });
});

describe("getPracticeMascot", () => {
  it("leans in to listen while the learner speaks", () => {
    expect(getPracticeMascot("listening", "none")).toEqual({
      pose: "asking",
    });
  });

  it("ponders while waiting for the answer to be judged", () => {
    expect(getPracticeMascot("thinking", "laugh")).toEqual({
      pose: "calm",
      cue: "think",
    });
  });

  it("celebrates a correct answer and encourages after a mistake", () => {
    expect(getPracticeMascot("proud", "none")).toEqual({
      pose: "delighted",
      cue: "nod",
    });
    expect(getPracticeMascot("encouraging", "none")).toEqual({
      pose: "thumbs-up",
    });
  });

  it("lets a flourish from the AI add a small reaction", () => {
    expect(getPracticeMascot("neutral", "surprised")).toEqual({
      pose: "surprised",
    });
    expect(getPracticeMascot("proud", "laugh")).toEqual({ pose: "happy" });
  });
});

describe("getSummaryPose", () => {
  it("cheers when the session earned XP", () => {
    expect(getSummaryPose(3)).toBe("cheer");
  });

  it("stays warm and encouraging when fewer tasks were finished", () => {
    expect(getSummaryPose(0)).toBe("thumbs-up");
  });
});
