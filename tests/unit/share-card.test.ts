import { describe, expect, it } from "vitest";
import {
  getPreviewScale,
  getShareImageFileName,
  SHARE_CARD_SIZES,
} from "@/lib/achievement/share-card";

describe("share card", () => {
  it("uses 9:16 for stories and 1:1 for squares", () => {
    const { story, square } = SHARE_CARD_SIZES;
    expect(story.width * 16).toBe(story.height * 9);
    expect(square.width).toBe(square.height);
  });

  it("names the file after the language, achievement, and format", () => {
    expect(
      getShareImageFileName({ kind: "level", level: 5 }, "jv", "story"),
    ).toBe("sapanusa-jv-level-5-story.png");
  });

  it("scales the full-size card down to the preview width", () => {
    expect(getPreviewScale("story", 270)).toBe(0.25);
    expect(getPreviewScale("square", 540)).toBe(0.5);
  });
});
