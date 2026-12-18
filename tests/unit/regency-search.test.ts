import { describe, expect, it } from "vitest";
import { listRegencies } from "@/lib/regions/regencies";
import {
  findRegencyByName,
  searchRegencies,
} from "@/lib/regions/regency-search";
import { splitTextMatch } from "@/lib/text-match";

const westJava = listRegencies("Jawa Barat");

describe("searchRegencies", () => {
  it("returns every regency while nothing is typed", () => {
    expect(searchRegencies(westJava, "  ")).toEqual([...westJava]);
  });

  it("matches the bare city name, ignoring case and the region type", () => {
    expect(searchRegencies(westJava, "bandung")).toEqual([
      "Kabupaten Bandung",
      "Kabupaten Bandung Barat",
      "Kota Bandung",
    ]);
  });

  it("puts names that start with the keyword before names that only contain it", () => {
    const results = searchRegencies(westJava, "ma");
    expect(results[0]).toBe("Kabupaten Majalengka");
    expect(results).toContain("Kota Tasikmalaya");
  });

  it("still matches when the region type is typed too", () => {
    expect(searchRegencies(westJava, "kota  bog")).toEqual(["Kota Bogor"]);
  });

  it("returns nothing for an unknown name", () => {
    expect(searchRegencies(westJava, "Denpasar")).toEqual([]);
  });
});

describe("findRegencyByName", () => {
  it("finds an exact name regardless of case and spacing", () => {
    expect(findRegencyByName(westJava, " kota  bandung ")).toBe("Kota Bandung");
  });

  it("does not guess from a partial name", () => {
    expect(findRegencyByName(westJava, "Bandung")).toBeUndefined();
  });
});

describe("splitTextMatch", () => {
  it("splits the label around the first match, keeping its casing", () => {
    expect(splitTextMatch("Kota Bandung", "band")).toEqual({
      before: "Kota ",
      match: "Band",
      after: "ung",
    });
  });

  it("returns null when nothing is typed or nothing matches", () => {
    expect(splitTextMatch("Kota Bandung", "")).toBeNull();
    expect(splitTextMatch("Kota Bandung", "bogor")).toBeNull();
  });
});
