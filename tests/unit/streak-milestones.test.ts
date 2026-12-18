import { describe, expect, it } from "vitest";
import { getStreakMilestoneProgress } from "@/lib/streak-milestones";

describe("getStreakMilestoneProgress", () => {
  it("aims at the first milestone without a streak", () => {
    expect(getStreakMilestoneProgress(0)).toEqual({
      tier: 0,
      nextMilestone: 3,
      isAllReached: false,
    });
  });

  it("moves to the next milestone once one is reached", () => {
    expect(getStreakMilestoneProgress(7).nextMilestone).toBe(14);
    expect(getStreakMilestoneProgress(4).nextMilestone).toBe(7);
  });

  it("upgrades the badge tier at every reached milestone", () => {
    expect(getStreakMilestoneProgress(2).tier).toBe(0);
    expect(getStreakMilestoneProgress(3).tier).toBe(1);
    expect(getStreakMilestoneProgress(29).tier).toBe(3);
    expect(getStreakMilestoneProgress(30).tier).toBe(4);
  });

  it("stays on the final milestone after every milestone is reached", () => {
    expect(getStreakMilestoneProgress(120)).toEqual({
      tier: 6,
      nextMilestone: 100,
      isAllReached: true,
    });
  });
});
