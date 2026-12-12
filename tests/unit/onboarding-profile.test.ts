import { describe, expect, it } from "vitest";
import {
  buildLanguageProfile,
  buildProfileSpeech,
  listKnownLanguages,
} from "@/lib/onboarding-profile";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.onboarding.profile;

const EMPTY_DRAFT = {
  province: "",
  regency: "",
  knownLanguages: [],
  targetLanguageName: null,
};

describe("buildLanguageProfile", () => {
  it("menandai semua baris belum diisi di awal", () => {
    expect(buildLanguageProfile(EMPTY_DRAFT).map(({ value }) => value)).toEqual(
      [null, null, null],
    );
  });

  it("menulis provinsi saja selama kotanya belum dipilih", () => {
    const [origin] = buildLanguageProfile({
      ...EMPTY_DRAFT,
      province: "Jawa Barat",
    });
    expect(origin.value).toBe("Jawa Barat");
  });

  it("merangkum asal daerah, bahasa dikuasai, dan bahasa target", () => {
    const rows = buildLanguageProfile({
      province: "Jawa Barat",
      regency: "Kota Bandung",
      knownLanguages: [
        { name: "Sunda", fluency: "fluent" },
        { name: "Sasak", fluency: "beginner" },
      ],
      targetLanguageName: "Jawa",
    });
    expect(rows).toEqual([
      { key: "origin", label: text.origin, value: "Bandung, Jawa Barat" },
      {
        key: "known",
        label: text.known,
        value: "Sunda (Lancar), Sasak (Pemula)",
      },
      { key: "target", label: text.target, value: "Jawa" },
    ]);
  });
});

describe("listKnownLanguages", () => {
  it("menggabungkan bahasa pilihan dan bahasa Lainnya", () => {
    expect(
      listKnownLanguages(
        [{ code: "su", fluency: "fluent" }],
        [{ name: "Sasak", fluency: "beginner" }],
      ),
    ).toEqual([
      { name: "Sunda", fluency: "fluent" },
      { name: "Sasak", fluency: "beginner" },
    ]);
  });
});

describe("buildProfileSpeech", () => {
  it("membacakan baris yang sudah diisi saja", () => {
    const rows = buildLanguageProfile({
      ...EMPTY_DRAFT,
      province: "Bali",
      targetLanguageName: "Jawa",
    });
    expect(buildProfileSpeech(rows)).toBe(
      `${text.speechIntro} Asal daerah: Bali. Mau belajar: Jawa. ${text.speechOutro}`,
    );
  });
});
