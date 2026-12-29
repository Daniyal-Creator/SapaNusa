import { REGIONAL_ARTICULATED_RIGS } from "@/lib/nusa-articulated-rigs";
import { COSTUME_RIGS } from "@/lib/nusa-costume-rigs";
import { JAWA_RIG, SUNDA_RIG, type NusaRig } from "@/lib/nusa-rig";
import type { NusaPose } from "@/lib/onboarding-mascot";
import {
  isIndonesianProvince,
  type IndonesianProvince,
} from "@/lib/regions/provinces";

/** Busana yang digambar dalam tiga ekspresi utuh (senang, sedih, bosan). */
export const COSTUME_OUTFITS = [
  "betawi",
  "batak-toba",
  "bali",
  "melayu",
  "minang",
  "palembang",
  "sasak",
] as const;
export type CostumeOutfit = (typeof COSTUME_OUTFITS)[number];

/** Busana daerah bersendi dari paket aset busana, dengan wajah netral dan wajah ekspresi terpisah. */
export const REGIONAL_ARTICULATED_OUTFITS = [
  "aceh",
  "lampung",
  "jateng",
  "diy",
  "jatim",
  "banten",
  "ambon",
  "banjar",
  "bugis",
  "dayak",
  "kaili",
  "kutai",
  "manado",
  "ntt",
  "papua",
  "gorontalo",
  "sulbar",
  "sultra",
  "kaltara",
  "malut",
] as const;
export type RegionalArticulatedOutfit =
  (typeof REGIONAL_ARTICULATED_OUTFITS)[number];

/** Busana yang dirakit dari potongan bersendi (tangan, kaki, ekor terpisah), jadi bisa bergerak penuh. */
export const ARTICULATED_OUTFITS = [
  "sunda",
  "jawa",
  ...REGIONAL_ARTICULATED_OUTFITS,
] as const;
export type ArticulatedOutfit = (typeof ARTICULATED_OUTFITS)[number];

export type NusaOutfit = ArticulatedOutfit | CostumeOutfit;

/** Semua busana, untuk memeriksa busana yang dikirim perangkat pemain lain. */
export const NUSA_OUTFIT_NAMES = [
  ...ARTICULATED_OUTFITS,
  ...COSTUME_OUTFITS,
] as const;

/** Busana bawaan, juga untuk provinsi yang busananya belum dibuat. */
export const DEFAULT_OUTFIT: NusaOutfit = "sunda";

// Gambar diam rakitan scripts/build-nusa-stills.mts, rasionya sama dengan panggung rig. Lebarnya dua kali
// tampilan terbesar (240 px) supaya tajam di layar retina; lebih besar dari itu detail gambar sumbernya tidak cukup.
export const OUTFIT_STILL_SIZE = { width: 480, height: 630 } as const;

export function getOutfitStillSrc(outfit: NusaOutfit): string {
  return `/nusa/stills/${outfit}.webp`;
}

// Busana daerah yang digambar utuh baru punya tiga ekspresi: senang, sedih, dan bosan.
export const COSTUME_MOODS = ["happy", "sad", "bored"] as const;
export type CostumeMood = (typeof COSTUME_MOODS)[number];

// Beberapa provinsi berbagi busana dengan tetangga yang budayanya paling dekat, misalnya Kalimantan
// Tengah memakai Dayak dan Papua Selatan memakai Papua.
const PROVINCE_OUTFITS: Partial<Record<IndonesianProvince, NusaOutfit>> = {
  Aceh: "aceh",
  "Sumatera Utara": "batak-toba",
  "Sumatera Barat": "minang",
  Riau: "melayu",
  "Kepulauan Riau": "melayu",
  Jambi: "melayu",
  "Kepulauan Bangka Belitung": "melayu",
  "Sumatera Selatan": "palembang",
  Bengkulu: "palembang",
  Lampung: "lampung",
  Banten: "banten",
  "DKI Jakarta": "betawi",
  "Jawa Barat": "sunda",
  "Jawa Tengah": "jateng",
  "DI Yogyakarta": "diy",
  "Jawa Timur": "jatim",
  Bali: "bali",
  "Nusa Tenggara Barat": "sasak",
  "Nusa Tenggara Timur": "ntt",
  "Kalimantan Barat": "dayak",
  "Kalimantan Tengah": "dayak",
  "Kalimantan Utara": "kaltara",
  "Kalimantan Selatan": "banjar",
  "Kalimantan Timur": "kutai",
  "Sulawesi Utara": "manado",
  Gorontalo: "gorontalo",
  "Sulawesi Tengah": "kaili",
  "Sulawesi Selatan": "bugis",
  "Sulawesi Barat": "sulbar",
  "Sulawesi Tenggara": "sultra",
  Maluku: "ambon",
  "Maluku Utara": "malut",
  Papua: "papua",
  "Papua Barat": "papua",
  "Papua Barat Daya": "papua",
  "Papua Tengah": "papua",
  "Papua Pegunungan": "papua",
  "Papua Selatan": "papua",
};

// Busana untuk tiap bahasa di Peta Bahasa Nusantara (kode di lib/map/regional-languages.ts).
// Bahasa Jawa sengaja tidak dipetakan: panel peta memakai Nusa Jawa animasi (components/nusa/nusa.tsx)
// yang ikut berbicara saat sapaannya diputar.
const LANGUAGE_OUTFITS: Partial<Record<string, NusaOutfit>> = {
  su: "sunda",
  bew: "betawi",
  ace: "aceh",
  btk: "batak-toba",
  min: "minang",
  msy: "melayu",
  plm: "palembang",
  ljp: "lampung",
  ban: "bali",
  sas: "sasak",
  ntt: "ntt",
  dyk: "dayak",
  bjn: "banjar",
  kty: "kutai",
  bug: "bugis",
  mnd: "manado",
  kai: "kaili",
  amb: "ambon",
  pap: "papua",
};

// Reaksi gembira, kagum, dan bertanya memakai wajah senang; kabar buruk memakai wajah sedih.
const COSTUME_MOOD_BY_POSE: Record<NusaPose, CostumeMood> = {
  greeting: "happy",
  calm: "happy",
  asking: "happy",
  happy: "happy",
  delighted: "happy",
  cheer: "happy",
  "welcome-wave": "happy",
  "welcome-cheer": "happy",
  surprised: "happy",
  confused: "sad",
  "thumbs-up": "happy",
  jumping: "happy",
  sad: "sad",
  bored: "bored",
};

/** Busana provinsi asal, atau null bila provinsinya kosong atau busananya belum dibuat. */
export function findOutfitForProvince(province: string): NusaOutfit | null {
  if (!isIndonesianProvince(province)) return null;
  return PROVINCE_OUTFITS[province] ?? null;
}

export function getOutfitForProvince(province: string): NusaOutfit {
  return findOutfitForProvince(province) ?? DEFAULT_OUTFIT;
}

export function getOutfitForLanguage(languageCode: string): NusaOutfit | null {
  return LANGUAGE_OUTFITS[languageCode] ?? null;
}

export function isArticulatedOutfit(
  outfit: NusaOutfit,
): outfit is ArticulatedOutfit {
  return (ARTICULATED_OUTFITS as readonly NusaOutfit[]).includes(outfit);
}

const ARTICULATED_RIGS: Record<ArticulatedOutfit, NusaRig> = {
  sunda: SUNDA_RIG,
  jawa: JAWA_RIG,
  ...REGIONAL_ARTICULATED_RIGS,
};

export function getCostumeMood(pose: NusaPose): CostumeMood {
  return COSTUME_MOOD_BY_POSE[pose];
}

export function getNusaRig(outfit: NusaOutfit, pose: NusaPose): NusaRig {
  if (isArticulatedOutfit(outfit)) return ARTICULATED_RIGS[outfit];
  return COSTUME_RIGS[outfit][getCostumeMood(pose)];
}

/** Semua rig satu busana, supaya gambarnya dimuat sekaligus sebelum busananya dipakai. */
export function listOutfitRigs(outfit: NusaOutfit): readonly NusaRig[] {
  if (isArticulatedOutfit(outfit)) return [ARTICULATED_RIGS[outfit]];
  return COSTUME_MOODS.map((mood) => COSTUME_RIGS[outfit][mood]);
}
