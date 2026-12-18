import type { LanguageCode } from "@/lib/languages";
import {
  findLanguageByProvince,
  FULL_MODE_LANGUAGES,
  REGIONAL_LANGUAGES,
  type FullModeLanguage,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import { findHomeLanguage } from "@/lib/regions/home-language";
import { isIndonesianProvince } from "@/lib/regions/provinces";

/**
 * Pilihan di peta Bahasa Target. Semua provinsi bisa diketuk: bahasa dengan data di peta,
 * atau provinsi yang bahasanya belum ada datanya sama sekali.
 */
export type TargetPick =
  | { kind: "language"; language: RegionalLanguage; provinceId: string | null }
  | { kind: "province"; provinceName: string; provinceId: string | null };

/** Daerah yang diketuk di peta: bahasa yang ada datanya, atau provinsi yang bahasanya segera hadir. */
export type MapSelection =
  | { kind: "language"; language: RegionalLanguage; provinceId?: string }
  | { kind: "soon"; provinceName: string; provinceId?: string };

export function pickLanguage(
  language: RegionalLanguage,
  provinceId?: string | null,
): TargetPick {
  return {
    kind: "language",
    language,
    provinceId: provinceId ?? language.provinceIds[0] ?? null,
  };
}

export function toTargetPick(selection: MapSelection): TargetPick {
  return selection.kind === "language"
    ? pickLanguage(selection.language, selection.provinceId)
    : {
        kind: "province",
        provinceName: selection.provinceName,
        provinceId: selection.provinceId ?? null,
      };
}

export function pickFullLanguage(code: LanguageCode): TargetPick | null {
  const language = FULL_MODE_LANGUAGES.find(
    (candidate) => candidate.code === code,
  );
  return language ? pickLanguage(language) : null;
}

/** Bahasa yang sudah punya Materi Lengkap; null bila pilihannya masih segera hadir. */
export function findLearnableLanguage(
  pick: TargetPick | null,
): FullModeLanguage | null {
  if (pick?.kind !== "language" || pick.language.mode !== "full") return null;
  return pick.language;
}

/** Status pilihan peta saat Akun menambah Bahasa Target. */
export type TargetPickStatus = "addable" | "alreadyLearning" | "comingSoon";

export function classifyTargetPick(
  pick: TargetPick,
  ownedCodes: LanguageCode[],
): TargetPickStatus {
  const language = findLearnableLanguage(pick);
  if (!language) return "comingSoon";
  return ownedCodes.includes(language.code) ? "alreadyLearning" : "addable";
}

export function getPickedLanguageCode(pick: TargetPick | null): string | null {
  return pick?.kind === "language" ? pick.language.code : null;
}

function toProvinceId(provinceName: string): string {
  return provinceName.trim().toLowerCase().replace(/\s+/g, "-");
}

/**
 * Bahasa di peta yang paling dekat dengan asal daerah pengguna: bahasa daerah asalnya bila ada di peta,
 * kalau tidak, bahasa provinsinya. null bila provinsinya belum ada di peta.
 */
export function findOriginLanguage(
  province: string,
  regency: string,
): RegionalLanguage | null {
  if (!isIndonesianProvince(province)) return null;
  const homeCode = findHomeLanguage(province, regency);
  return (
    REGIONAL_LANGUAGES.find(({ code }) => code === homeCode) ??
    findLanguageByProvince(REGIONAL_LANGUAGES, toProvinceId(province)) ??
    null
  );
}
