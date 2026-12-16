import { describe, expect, it } from "vitest";
import { onboardingSchema } from "@/lib/validators/onboarding";

const VALID_INPUT = {
  province: "Jawa Barat",
  regency: "Kota Bandung",
  spokenLanguages: [{ code: "su", fluency: "fluent" }],
  otherLanguages: [],
  targetLanguage: "jv",
};

describe("onboardingSchema", () => {
  it("accepts a complete onboarding", () => {
    expect(onboardingSchema.safeParse(VALID_INPUT).success).toBe(true);
  });

  it("allows learners who speak no regional language yet", () => {
    expect(
      onboardingSchema.safeParse({ ...VALID_INPUT, spokenLanguages: [] })
        .success,
    ).toBe(true);
  });

  it("accepts an optional nickname with the sign-up rules", () => {
    expect(
      onboardingSchema.safeParse({ ...VALID_INPUT, nickname: "  Dani " }),
    ).toMatchObject({ success: true, data: { nickname: "Dani" } });
    expect(
      onboardingSchema.safeParse({ ...VALID_INPUT, nickname: "D" }).success,
    ).toBe(false);
  });

  it("rejects a province outside the list", () => {
    expect(
      onboardingSchema.safeParse({ ...VALID_INPUT, province: "Atlantis" })
        .success,
    ).toBe(false);
  });

  it("rejects a regency from another province", () => {
    expect(
      onboardingSchema.safeParse({ ...VALID_INPUT, regency: "Kota Malang" })
        .success,
    ).toBe(false);
  });

  it("accepts a language that is not listed yet", () => {
    expect(
      onboardingSchema.safeParse({
        ...VALID_INPUT,
        otherLanguages: [{ name: "Gayo", fluency: "beginner" }],
      }).success,
    ).toBe(true);
  });

  it("rejects an empty other language name", () => {
    expect(
      onboardingSchema.safeParse({
        ...VALID_INPUT,
        otherLanguages: [{ name: "  ", fluency: "beginner" }],
      }).success,
    ).toBe(false);
  });

  it("rejects the same spoken language twice", () => {
    expect(
      onboardingSchema.safeParse({
        ...VALID_INPUT,
        spokenLanguages: [
          { code: "su", fluency: "fluent" },
          { code: "su", fluency: "beginner" },
        ],
      }).success,
    ).toBe(false);
  });

  it("only offers full-mode languages as the target", () => {
    expect(
      onboardingSchema.safeParse({ ...VALID_INPUT, targetLanguage: "min" })
        .success,
    ).toBe(false);
  });

  it("keeps other languages only when they really exist", () => {
    const parsed = onboardingSchema.safeParse({
      ...VALID_INPUT,
      otherLanguages: [{ name: "gayo", fluency: "beginner" }],
    });
    expect(parsed.data?.otherLanguages).toEqual([
      { name: "Gayo", fluency: "beginner" },
    ]);
    expect(
      onboardingSchema.safeParse({
        ...VALID_INPUT,
        otherLanguages: [{ name: "Bahasa Ngasal", fluency: "beginner" }],
      }).success,
    ).toBe(false);
  });
});
