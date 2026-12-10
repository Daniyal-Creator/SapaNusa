import { describe, expect, it } from "vitest";
import { INDONESIAN_PROVINCES } from "@/lib/regions/provinces";
import { listRegencies, REGENCIES_BY_PROVINCE } from "@/lib/regions/regencies";

const TOTAL_REGENCIES = 514;

describe("listRegencies", () => {
  it("lists the cities of the chosen province", () => {
    expect(listRegencies("Jawa Barat")).toContain("Kota Bandung");
    expect(listRegencies("Jawa Barat")).not.toContain("Kota Malang");
  });

  it("returns nothing until a province is chosen", () => {
    expect(listRegencies("")).toEqual([]);
  });

  it("covers every province and all 514 regencies and cities", () => {
    const counts = INDONESIAN_PROVINCES.map(
      (province) => REGENCIES_BY_PROVINCE[province].length,
    );
    expect(counts.every((count) => count > 0)).toBe(true);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(TOTAL_REGENCIES);
  });
});
