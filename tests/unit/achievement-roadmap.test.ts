import { describe, expect, it } from "vitest";
import {
  getAchievementRoadmap,
  ROADMAP_MAX_LEVEL,
} from "@/lib/achievement/achievement-roadmap";
import { getLevelMinXp, getLevelProgress } from "@/lib/xp";

describe("level minimum XP", () => {
  it("starts level 1 at zero XP", () => {
    expect(getLevelMinXp(1)).toBe(0);
  });

  it("matches the level reached at that XP", () => {
    for (let level = 1; level <= ROADMAP_MAX_LEVEL; level += 1) {
      const minXp = getLevelMinXp(level);
      expect(getLevelProgress(minXp).level).toBe(level);
      expect(getLevelProgress(minXp - 1).level).toBe(Math.max(1, level - 1));
    }
  });
});

describe("achievement roadmap", () => {
  it("lists every badge and levels up to the preview limit", () => {
    const { badges, levels } = getAchievementRoadmap(0);
    expect(badges).toHaveLength(5);
    expect(levels).toHaveLength(ROADMAP_MAX_LEVEL);
    expect(levels.at(-1)?.achievement).toEqual({
      kind: "level",
      level: ROADMAP_MAX_LEVEL,
    });
  });

  it("marks earned, next, and locked achievements", () => {
    const { badges, levels } = getAchievementRoadmap(600);
    expect(badges.map(({ status }) => status)).toEqual([
      "earned",
      "earned",
      "next",
      "locked",
      "locked",
    ]);
    expect(badges[2]?.xpNeeded).toBe(900);
    expect(levels[0]?.status).toBe("earned");
  });

  it("marks everything earned past the highest threshold", () => {
    const { badges } = getAchievementRoadmap(99999);
    expect(badges.every(({ status }) => status === "earned")).toBe(true);
  });
});
