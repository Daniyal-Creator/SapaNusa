import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  getUnitTestMedalId,
  getUnitTestMedalImage,
  UNIT_TEST_MEDAL_IDS,
} from "@/lib/achievement/unit-test-medals";
import { formatMedalOwner } from "@/lib/achievement/medal-owner";
import { AKSARA_SCRIPTS } from "@/lib/aksara/curriculum";
import { UNIT_SEEDS } from "@/lib/db/fixtures";

const vocabularyTitles = Object.values(UNIT_SEEDS)
  .flat()
  .map(({ title }) => title);
const aksaraTitles = Object.values(AKSARA_SCRIPTS).flatMap(({ units }) =>
  units.map(({ title }) => title),
);

describe("getUnitTestMedalId", () => {
  it.each([
    ["Salam dan Perkenalan", "salam"],
    ["Keluarga", "keluarga"],
    ["Makanan", "makanan"],
  ])("memilih medali sesuai tema unit %s", (title, medalId) => {
    expect(getUnitTestMedalId(title)).toBe(medalId);
  });

  it("memberi setiap unit Aksara medali yang berbeda", () => {
    const medalIds = aksaraTitles.map(getUnitTestMedalId);
    expect(new Set(medalIds).size).toBe(aksaraTitles.length);
  });

  it("tidak memakai medali cadangan untuk unit yang sudah ada", () => {
    const medalIds = [...vocabularyTitles, ...aksaraTitles].map(
      getUnitTestMedalId,
    );
    expect(medalIds).not.toContain("batik");
  });

  it("memakai medali batik untuk unit yang belum dikenal", () => {
    expect(getUnitTestMedalId("Arah dan Tempat")).toBe("batik");
  });
});

describe("getUnitTestMedalImage", () => {
  it.each(UNIT_TEST_MEDAL_IDS)("punya berkas gambar untuk %s", (medalId) => {
    expect(existsSync(`public${getUnitTestMedalImage(medalId)}`)).toBe(true);
  });
});

describe("formatMedalOwner", () => {
  it("menulis nama peraih dan tanggal raih dengan huruf besar", () => {
    expect(formatMedalOwner("Manu", new Date(2026, 11, 25))).toBe(
      "MANU · 25 DES 2026",
    );
  });
});
