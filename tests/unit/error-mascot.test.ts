import { describe, expect, it } from "vitest";
import { getErrorHomeHref, getErrorMascotReaction } from "@/lib/error-mascot";

describe("getErrorMascotReaction", () => {
  it("starts with a confused thinking pose and cycles through encouraging reactions on tap", () => {
    expect(getErrorMascotReaction(0)).toEqual({
      pose: "confused",
      cue: "think",
      bubbleIndex: 0,
    });
    expect(getErrorMascotReaction(1)).toEqual({
      pose: "asking",
      cue: "nod",
      bubbleIndex: 1,
    });
    expect(getErrorMascotReaction(2)).toEqual({
      pose: "greeting",
      cue: "think",
      bubbleIndex: 2,
    });
    expect(getErrorMascotReaction(3)).toEqual(getErrorMascotReaction(0));
  });

  it("clamps negative counts safely to the initial reaction", () => {
    expect(getErrorMascotReaction(-4)).toEqual(getErrorMascotReaction(0));
  });
});

describe("getErrorHomeHref", () => {
  it("returns /belajar inside the app shell and / at the root", () => {
    expect(getErrorHomeHref(true)).toBe("/belajar");
    expect(getErrorHomeHref(false)).toBe("/");
  });
});
