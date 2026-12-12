import { describe, expect, it } from "vitest";
import {
  findActiveSectionId,
  getNextHeaderCondensed,
} from "@/lib/landing-header";

describe("getNextHeaderCondensed", () => {
  it("tetap besar di puncak halaman dan menyusut setelah scroll cukup jauh", () => {
    expect(getNextHeaderCondensed(false, 0)).toBe(false);
    expect(getNextHeaderCondensed(false, 40)).toBe(false);
    expect(getNextHeaderCondensed(false, 100)).toBe(true);
  });

  it("tidak langsung membesar lagi saat posisi scroll bergeser sedikit", () => {
    expect(getNextHeaderCondensed(true, 40)).toBe(true);
    expect(getNextHeaderCondensed(true, 4)).toBe(false);
  });
});

describe("findActiveSectionId", () => {
  const sections = [
    { id: "tentang", top: -900 },
    { id: "peta", top: 120 },
    { id: "fitur", top: 1400 },
  ];

  it("memilih section terakhir yang sudah melewati garis aktif", () => {
    expect(findActiveSectionId(sections, 200, false)).toBe("peta");
    expect(findActiveSectionId(sections, 100, false)).toBe("tentang");
  });

  it("tidak memilih apa pun saat masih di hero", () => {
    const belowHero = sections.map((section) => ({
      ...section,
      top: section.top + 2000,
    }));
    expect(findActiveSectionId(belowHero, 200, false)).toBeNull();
  });

  it("memilih section terakhir di dasar halaman", () => {
    expect(findActiveSectionId(sections, 200, true)).toBe("fitur");
    expect(findActiveSectionId([], 200, true)).toBeNull();
  });
});
