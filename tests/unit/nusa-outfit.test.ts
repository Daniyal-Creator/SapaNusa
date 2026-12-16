import { describe, expect, it } from "vitest";
import { COSTUME_RIGS } from "@/lib/nusa-costume-rigs";
import {
  COSTUME_MOODS,
  COSTUME_OUTFITS,
  getCostumeMood,
  getNusaRig,
  getOutfitForProvince,
  listOutfitRigs,
  REGIONAL_ARTICULATED_OUTFITS,
  type NusaOutfit,
} from "@/lib/nusa-outfit";
import { REGIONAL_ARTICULATED_RIGS } from "@/lib/nusa-articulated-rigs";
import { JAWA_RIG, SUNDA_RIG, type NusaRig } from "@/lib/nusa-rig";
import { INDONESIAN_PROVINCES } from "@/lib/regions/provinces";

function listAllRigs(): NusaRig[] {
  return [
    SUNDA_RIG,
    JAWA_RIG,
    ...COSTUME_OUTFITS.flatMap((outfit) =>
      COSTUME_MOODS.map((mood) => COSTUME_RIGS[outfit][mood]),
    ),
    ...REGIONAL_ARTICULATED_OUTFITS.map(
      (outfit) => REGIONAL_ARTICULATED_RIGS[outfit],
    ),
  ];
}

describe("getOutfitForProvince", () => {
  it("memakaikan busana daerah sesuai provinsi asal", () => {
    expect(getOutfitForProvince("DKI Jakarta")).toBe("betawi");
    expect(getOutfitForProvince("Aceh")).toBe("aceh");
    expect(getOutfitForProvince("Sumatera Utara")).toBe("batak-toba");
    expect(getOutfitForProvince("Sumatera Selatan")).toBe("palembang");
    expect(getOutfitForProvince("Kepulauan Riau")).toBe("melayu");
    expect(getOutfitForProvince("Kalimantan Selatan")).toBe("banjar");
    expect(getOutfitForProvince("Papua Pegunungan")).toBe("papua");
    expect(getOutfitForProvince("Jawa Barat")).toBe("sunda");
  });

  it("memakaikan busana Jawa dan provinsi baru yang kini punya busana sendiri", () => {
    expect(getOutfitForProvince("Jawa Tengah")).toBe("jateng");
    expect(getOutfitForProvince("DI Yogyakarta")).toBe("diy");
    expect(getOutfitForProvince("Jawa Timur")).toBe("jatim");
    expect(getOutfitForProvince("Banten")).toBe("banten");
    expect(getOutfitForProvince("Gorontalo")).toBe("gorontalo");
    expect(getOutfitForProvince("Kalimantan Utara")).toBe("kaltara");
  });

  it("memakai busana Sunda untuk masukan yang bukan provinsi", () => {
    expect(getOutfitForProvince("")).toBe("sunda");
  });

  it("memakai setiap busana daerah untuk paling tidak satu provinsi", () => {
    const used = new Set<NusaOutfit>(
      INDONESIAN_PROVINCES.map(getOutfitForProvince),
    );
    for (const outfit of [
      ...COSTUME_OUTFITS,
      ...REGIONAL_ARTICULATED_OUTFITS,
    ]) {
      expect(used).toContain(outfit);
    }
  });
});

describe("getNusaRig", () => {
  it("memilih wajah senang, sedih, atau bosan sesuai pose", () => {
    expect(getCostumeMood("greeting")).toBe("happy");
    expect(getCostumeMood("sad")).toBe("sad");
    expect(getCostumeMood("bored")).toBe("bored");
    expect(getNusaRig("betawi", "sad")).toBe(COSTUME_RIGS.betawi.sad);
    expect(getNusaRig("sunda", "sad")).toBe(SUNDA_RIG);
  });

  it("memuat semua ekspresi satu busana sekaligus", () => {
    expect(listOutfitRigs("betawi")).toHaveLength(COSTUME_MOODS.length);
    expect(listOutfitRigs("sunda")).toEqual([SUNDA_RIG]);
    expect(listOutfitRigs("kaili")).toEqual([REGIONAL_ARTICULATED_RIGS.kaili]);
    expect(getNusaRig("kaili", "bored")).toBe(REGIONAL_ARTICULATED_RIGS.kaili);
  });

  it("memakai rasio panggung yang sama untuk semua busana", () => {
    const sundaRatio = SUNDA_RIG.stage.width / SUNDA_RIG.stage.height;
    for (const { stage } of listAllRigs()) {
      expect(stage.width / stage.height).toBeCloseTo(sundaRatio, 2);
    }
  });

  it("menampilkan setiap potongan utuh di dalam panggung, tanpa terpotong", () => {
    for (const { stage, parts, folder } of listAllRigs()) {
      for (const { box, id } of parts) {
        const where = `${folder}/${id}`;
        expect(box.x, where).toBeGreaterThanOrEqual(stage.x);
        expect(box.y, where).toBeGreaterThanOrEqual(stage.y);
        expect(box.x + box.width, where).toBeLessThanOrEqual(
          stage.x + stage.width,
        );
        expect(box.y + box.height, where).toBeLessThanOrEqual(
          stage.y + stage.height,
        );
      }
    }
  });
});

describe("getNusaRig untuk busana bersendi", () => {
  it("memakai rig Jawa berlapis untuk Nusa Jawa", () => {
    expect(getNusaRig("jawa", "calm")).toBe(JAWA_RIG);
    expect(listOutfitRigs("jawa")).toEqual([JAWA_RIG]);
  });

  it("memberi rig Jawa rasio panggung yang sama dengan Sunda", () => {
    expect(JAWA_RIG.stage.width / JAWA_RIG.stage.height).toBeCloseTo(
      SUNDA_RIG.stage.width / SUNDA_RIG.stage.height,
    );
  });
});
