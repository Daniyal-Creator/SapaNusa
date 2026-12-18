import { describe, expect, it } from "vitest";
import {
  estimateOverviewSectionHeights,
  splitOverviewIntoColumns,
  type WeightedOverviewSection,
} from "@/lib/profile-layout";

describe("splitOverviewIntoColumns", () => {
  it("fills the left column first before overflowing to the right when total content fits", () => {
    const shortSections: WeightedOverviewSection[] = [
      { id: "languages", estimatedHeight: 160 },
      { id: "achievements", estimatedHeight: 210 },
    ];

    const result = splitOverviewIntoColumns(shortSections);
    expect(result.left).toEqual(["languages", "achievements"]);
    expect(result.right).toEqual([]);
  });

  it("fills the left column with languages, achievements, and invite before moving play records to the right", () => {
    const sections = estimateOverviewSectionHeights({
      languageCount: 1,
      canAddLanguage: true,
      invitedFriendCount: 0,
      savedReportCount: 0,
    });

    const result = splitOverviewIntoColumns(sections);
    expect(result.left).toEqual(["languages", "achievements", "invite"]);
    expect(result.right).toEqual(["playRecords"]);
  });

  it("preserves reading order across left then right columns for heavy profiles", () => {
    const sections = estimateOverviewSectionHeights({
      languageCount: 2,
      canAddLanguage: false,
      invitedFriendCount: 3,
      savedReportCount: 3,
    });

    const result = splitOverviewIntoColumns(sections);
    expect([...result.left, ...result.right]).toEqual([
      "languages",
      "achievements",
      "invite",
      "playRecords",
    ]);
    expect(result.left.length).toBeGreaterThanOrEqual(2);
    expect(result.right.length).toBeGreaterThanOrEqual(1);
  });

  it("returns empty columns when given no sections", () => {
    expect(splitOverviewIntoColumns([])).toEqual({ left: [], right: [] });
  });
});
