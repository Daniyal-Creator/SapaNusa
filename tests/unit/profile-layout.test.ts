import { describe, expect, it } from "vitest";
import {
  estimateOverviewSectionHeights,
  splitOverviewIntoColumns,
  type WeightedOverviewSection,
} from "@/lib/profile-layout";

const SECTION_GAP = 24;

function columnHeight(
  ids: string[],
  sections: readonly WeightedOverviewSection[],
) {
  const heights = ids.map(
    (id) => sections.find((section) => section.id === id)?.estimatedHeight ?? 0,
  );
  return (
    heights.reduce((sum, height) => sum + height, 0) +
    SECTION_GAP * Math.max(heights.length - 1, 0)
  );
}

describe("splitOverviewIntoColumns", () => {
  it("keeps play records at the top of the right column", () => {
    const sections = estimateOverviewSectionHeights({
      languageCount: 1,
      canAddLanguage: true,
      friendCount: 0,
      invitedFriendCount: 0,
      savedReportCount: 0,
    });

    expect(splitOverviewIntoColumns(sections).right[0]).toBe("playRecords");
  });

  it("moves a section to the right when the right column is emptier", () => {
    const sections: WeightedOverviewSection[] = [
      { id: "languages", estimatedHeight: 160 },
      { id: "achievements", estimatedHeight: 320 },
      { id: "friends", estimatedHeight: 300 },
      { id: "invite", estimatedHeight: 150 },
      { id: "playRecords", estimatedHeight: 200 },
    ];

    expect(splitOverviewIntoColumns(sections)).toEqual({
      left: ["languages", "achievements", "invite"],
      right: ["playRecords", "friends"],
    });
  });

  it("moves sections to the left when play records are tall", () => {
    const sections: WeightedOverviewSection[] = [
      { id: "languages", estimatedHeight: 160 },
      { id: "achievements", estimatedHeight: 320 },
      { id: "friends", estimatedHeight: 130 },
      { id: "invite", estimatedHeight: 150 },
      { id: "playRecords", estimatedHeight: 900 },
    ];

    expect(splitOverviewIntoColumns(sections)).toEqual({
      left: ["languages", "achievements", "friends", "invite"],
      right: ["playRecords"],
    });
  });

  it("keeps both columns within one section of each other for busy profiles", () => {
    const sections = estimateOverviewSectionHeights({
      languageCount: 2,
      canAddLanguage: false,
      friendCount: 12,
      invitedFriendCount: 3,
      savedReportCount: 3,
    });

    const { left, right } = splitOverviewIntoColumns(sections);
    expect([...left, ...right].sort()).toEqual(
      sections.map(({ id }) => id).sort(),
    );
    const tallestSection = Math.max(
      ...sections.map(({ estimatedHeight }) => estimatedHeight),
    );
    expect(
      Math.abs(columnHeight(left, sections) - columnHeight(right, sections)),
    ).toBeLessThanOrEqual(tallestSection + SECTION_GAP);
  });

  it("returns empty columns when given no sections", () => {
    expect(splitOverviewIntoColumns([])).toEqual({ left: [], right: [] });
  });
});
