import { describe, expect, it } from "vitest";
import { listHeroGreetings, toShortPhrase } from "@/lib/landing-greetings";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";

describe("toShortPhrase", () => {
  it("mengambil kalimat pertama tanpa tanda baca", () => {
    expect(toShortPhrase("Sugeng rawuh! Ayo sinau basa Jawa bareng.")).toBe(
      "Sugeng rawuh",
    );
    expect(toShortPhrase("Horas! Boha kabarmu?")).toBe("Horas");
    expect(toShortPhrase("Apa kabar, Bang? Sehat-sehat aje kan?")).toBe(
      "Apa kabar, Bang",
    );
  });

  it("tetap mengembalikan teks utuh bila tidak ada tanda akhir kalimat", () => {
    expect(toShortPhrase("Tabik pun")).toBe("Tabik pun");
  });
});

describe("listHeroGreetings", () => {
  it("dimulai dari Jawa lalu Sunda", () => {
    const [first, second] = listHeroGreetings();
    expect(first).toEqual({
      code: "jv",
      languageName: "Jawa",
      phrase: "Sugeng rawuh",
    });
    expect(second).toEqual({
      code: "su",
      languageName: "Sunda",
      phrase: "Wilujeng sumping",
    });
  });

  it("melewati kode bahasa yang tidak ada di daftar", () => {
    const onlyJava = REGIONAL_LANGUAGES.filter((item) => item.code === "jv");
    expect(listHeroGreetings(onlyJava)).toEqual([
      { code: "jv", languageName: "Jawa", phrase: "Sugeng rawuh" },
    ]);
  });
});
