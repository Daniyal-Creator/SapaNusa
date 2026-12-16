import { describe, expect, it } from "vitest";
import {
  describeLanguagesChange,
  describeOriginChange,
  getMascotReaction,
  getLanguageAddedReaction,
  getProvinceGreeting,
  joinNames,
  shortenRegencyName,
} from "@/lib/onboarding-mascot";
import { UI_TEXT } from "@/lib/ui-text";
import { SPOKEN_LANGUAGE_NAMES } from "@/lib/validators/onboarding";

const text = UI_TEXT.onboarding.mascot;

describe("getMascotReaction", () => {
  it("menyapa di langkah pertama dan bertanya saat kembali ke langkah kedua", () => {
    expect(
      getMascotReaction({
        kind: "step-entered",
        stepIndex: 0,
        direction: "forward",
      }),
    ).toEqual({
      pose: "greeting",
      speech: { text: text.stepIntros[0] },
    });
    expect(
      getMascotReaction({
        kind: "step-entered",
        stepIndex: 1,
        direction: "back",
      }).pose,
    ).toBe("asking");
  });

  it("senang saat maju ke langkah berikutnya", () => {
    expect(
      getMascotReaction({
        kind: "step-entered",
        stepIndex: 1,
        direction: "forward",
      }),
    ).toEqual({ pose: "happy", speech: { text: text.stepIntros[1] } });
  });

  it("memakai langkah terdekat bila nomor langkah di luar jangkauan", () => {
    expect(
      getMascotReaction({
        kind: "step-entered",
        stepIndex: 9,
        direction: "back",
      }).speech.text,
    ).toBe(text.stepIntros[2]);
  });

  it("senang dan bertanya kota dengan sapaan daerah saat provinsi dipilih", () => {
    expect(
      getMascotReaction({ kind: "province-picked", province: "Jawa Barat" }),
    ).toEqual({
      pose: "delighted",
      speech: { text: "Wih, urang Sunda! Kotanya mana?" },
      cue: "nod",
    });
  });

  it("acungkan jempol untuk bahasa yang lancar", () => {
    const reaction = getMascotReaction({
      kind: "fluency-changed",
      languageName: "Sunda",
      fluency: "fluent",
    });
    expect(reaction.pose).toBe("thumbs-up");
    expect(reaction.speech.text).toContain("Sunda");
  });

  it("menyapa dalam bahasa daerah yang dipilih di peta", () => {
    expect(
      getMascotReaction({
        kind: "region-greeted",
        greeting: "Wilujeng sumping!",
        meaning: "Selamat datang!",
        languageCode: "su",
      }),
    ).toEqual({
      pose: "happy",
      speech: {
        text: "Wilujeng sumping!",
        languageCode: "su",
        translation: "Selamat datang!",
      },
      cue: "nod",
    });
  });

  it("bingung saat Lanjut ditekan sebelum asal daerah dipilih", () => {
    const reaction = getMascotReaction({ kind: "origin-missing" });
    expect(reaction.pose).toBe("confused");
    expect(reaction.cue).toBe("think");
  });

  it("sedih bercanda saat bahasa dihapus", () => {
    expect(getMascotReaction({ kind: "language-removed" })).toEqual({
      pose: "sad",
      speech: { text: "Yahh, kok dihapus? Kamu nggak pede ya?" },
    });
  });

  it("kaget saat kolom bahasa Lainnya dibuka", () => {
    expect(getMascotReaction({ kind: "other-language-opened" }).pose).toBe(
      "surprised",
    );
  });

  it("menimbang selama pilihan disimpan, menggeleng bila gagal", () => {
    expect(getMascotReaction({ kind: "save-started" })).toEqual({
      pose: "asking",
      speech: { text: text.saving },
      cue: "think",
    });
    expect(getMascotReaction({ kind: "save-failed" })).toMatchObject({
      pose: "sad",
      cue: "shake",
    });
  });

  it("bosan saat pengguna lama tidak memilih", () => {
    expect(getMascotReaction({ kind: "idle" })).toEqual({
      pose: "bored",
      speech: { text: text.idle },
    });
  });
});

describe("getProvinceGreeting", () => {
  it("memakai nama provinsi bila bahasa daerahnya tidak dominan", () => {
    expect(getProvinceGreeting("Papua")).toBe(text.provinceFallback("Papua"));
  });
});

describe("shortenRegencyName", () => {
  it("membuang awalan Kabupaten, Kota, dan Administrasi", () => {
    expect(shortenRegencyName("Kota Bandung")).toBe("Bandung");
    expect(shortenRegencyName("Kabupaten Sleman")).toBe("Sleman");
    expect(shortenRegencyName("Kota Administrasi Jakarta Utara ")).toBe(
      "Jakarta Utara",
    );
  });
});

describe("describeOriginChange", () => {
  const empty = { province: "", regency: "" };

  it("melaporkan provinsi yang baru dipilih", () => {
    expect(
      describeOriginChange(empty, { province: "Bali", regency: "" }),
    ).toEqual({ kind: "province-picked", province: "Bali" });
  });

  it("melaporkan kota yang baru dipilih", () => {
    expect(
      describeOriginChange(
        { province: "Bali", regency: "" },
        { province: "Bali", regency: "Kota Denpasar" },
      ),
    ).toEqual({ kind: "regency-picked", regency: "Kota Denpasar" });
  });

  it("diam bila tidak ada yang berubah", () => {
    expect(describeOriginChange(empty, empty)).toBeNull();
  });
});

describe("describeLanguagesChange", () => {
  const sunda = { name: "Sunda", fluency: "conversational" } as const;

  it("melaporkan bahasa yang baru dicentang", () => {
    expect(describeLanguagesChange([], [sunda])).toEqual({
      kind: "language-added",
      languageName: "Sunda",
      knownLanguageNames: ["Sunda"],
    });
  });

  it("melaporkan perubahan tingkat kelancaran", () => {
    expect(
      describeLanguagesChange([sunda], [{ ...sunda, fluency: "fluent" }]),
    ).toEqual({
      kind: "fluency-changed",
      languageName: "Sunda",
      fluency: "fluent",
    });
  });

  it("melaporkan bahasa yang dilepas", () => {
    expect(describeLanguagesChange([sunda], [])).toEqual({
      kind: "language-removed",
    });
  });
});

describe("getLanguageAddedReaction", () => {
  it("senang biasa untuk tiga bahasa pertama", () => {
    expect(getLanguageAddedReaction("Sunda", ["Jawa", "Sunda"])).toEqual({
      pose: "happy",
      speech: { text: text.languageAdded("Sunda") },
      cue: "nod",
    });
  });

  it("kagum saat bahasanya lebih dari tiga", () => {
    expect(
      getLanguageAddedReaction("Bali", ["Jawa", "Sunda", "Minang", "Bali"]),
    ).toEqual({
      pose: "surprised",
      speech: { text: text.languagesAppreciated(4, "Bali") },
    });
  });

  it("memuji bahasa tersulit dan tetap menyebut bahasa lainnya", () => {
    const known = ["Jawa", "Sunda", "Minang", "Batak", "Betawi", "Sasak"];
    expect(getLanguageAddedReaction("Sasak", known)).toEqual({
      pose: "thumbs-up",
      speech: {
        text: text.hardLanguagePraised(
          "Batak",
          "Jawa, Sunda, Minang, Betawi, dan Sasak",
        ),
      },
    });
  });

  it("menyebut semua bahasa bila tidak ada yang tergolong sulit", () => {
    const known = ["Sunda", "Minang", "Betawi", "Melayu", "Banjar", "Sasak"];
    expect(getLanguageAddedReaction("Sasak", known).speech.text).toBe(
      text.manyLanguagesPraised(6, joinNames(known)),
    );
  });

  it("merayakan dengan meriah bila semua bahasa dikuasai", () => {
    const known = Object.values(SPOKEN_LANGUAGE_NAMES);
    expect(getLanguageAddedReaction("Melayu", known)).toEqual({
      pose: "jumping",
      speech: { text: text.allLanguagesCelebrated(known.length) },
      celebrate: true,
    });
  });
});

describe("joinNames", () => {
  it("menyambung daftar dengan koma dan kata dan", () => {
    expect(joinNames([])).toBe("");
    expect(joinNames(["Jawa"])).toBe("Jawa");
    expect(joinNames(["Jawa", "Sunda"])).toBe("Jawa dan Sunda");
    expect(joinNames(["Jawa", "Sunda", "Bali"])).toBe("Jawa, Sunda, dan Bali");
  });
});
