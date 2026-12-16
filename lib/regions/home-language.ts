import type {
  SpokenLanguage,
  SpokenLanguageCode,
} from "@/lib/validators/onboarding";
import type { IndonesianProvince } from "./provinces";

// Hanya provinsi yang bahasa daerahnya jelas dominan; sisanya dibiarkan kosong agar tebakan tidak salah.
const PROVINCE_LANGUAGES: Partial<
  Record<IndonesianProvince, SpokenLanguageCode>
> = {
  Aceh: "ace",
  "Sumatera Utara": "btk",
  "Sumatera Barat": "min",
  Riau: "ms",
  "Kepulauan Riau": "ms",
  Jambi: "ms",
  "Kepulauan Bangka Belitung": "ms",
  Banten: "su",
  "DKI Jakarta": "bew",
  "Jawa Barat": "su",
  "Jawa Tengah": "jv",
  "DI Yogyakarta": "jv",
  "Jawa Timur": "jv",
  Bali: "ban",
  "Kalimantan Selatan": "bjn",
  "Sulawesi Selatan": "bug",
};

// Daerah yang bahasanya berbeda dari mayoritas provinsinya.
const REGENCY_LANGUAGES: Record<string, SpokenLanguageCode> = {
  "Kabupaten Bangkalan": "mad",
  "Kabupaten Sampang": "mad",
  "Kabupaten Pamekasan": "mad",
  "Kabupaten Sumenep": "mad",
  "Kabupaten Cirebon": "jv",
  "Kota Cirebon": "jv",
  "Kabupaten Indramayu": "jv",
  "Kabupaten Serang": "jv",
  "Kota Serang": "jv",
  "Kota Cilegon": "jv",
  // Sasak hanya dominan di Pulau Lombok; Sumbawa dan Bima punya bahasanya sendiri.
  "Kabupaten Lombok Barat": "sas",
  "Kabupaten Lombok Tengah": "sas",
  "Kabupaten Lombok Timur": "sas",
  "Kabupaten Lombok Utara": "sas",
  "Kota Mataram": "sas",
};

const HOME_LANGUAGE_FLUENCY = "fluent";

export function findHomeLanguage(
  province: IndonesianProvince,
  regency: string,
): SpokenLanguageCode | null {
  return REGENCY_LANGUAGES[regency] ?? PROVINCE_LANGUAGES[province] ?? null;
}

/**
 * Mencentang bahasa daerah asal. Bahasa asal sebelumnya dilepas bila asal daerah diganti,
 * tetapi bahasa yang dipilih sendiri oleh pengguna tidak disentuh.
 */
export function applyHomeLanguage(
  languages: SpokenLanguage[],
  previousHome: SpokenLanguageCode | null,
  nextHome: SpokenLanguageCode | null,
): SpokenLanguage[] {
  if (previousHome === nextHome) return languages;
  const withoutPrevious = languages.filter(({ code }) => code !== previousHome);
  const hasNext = withoutPrevious.some(({ code }) => code === nextHome);
  if (!nextHome || hasNext) return withoutPrevious;
  return [
    { code: nextHome, fluency: HOME_LANGUAGE_FLUENCY },
    ...withoutPrevious,
  ];
}
