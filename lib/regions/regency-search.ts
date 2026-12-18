import { normalizeSearchText } from "@/lib/text-match";

// Orang biasanya mengetik nama kotanya saja ("Bandung"), bukan "Kabupaten Bandung",
// jadi awalan jenis wilayah diabaikan saat mengurutkan hasil.
const REGION_TYPE_PREFIX = /^(kabupaten|kota)\s+/;

function stripRegionType(name: string): string {
  return name.replace(REGION_TYPE_PREFIX, "");
}

/**
 * Menyaring kabupaten/kota yang namanya memuat kata kunci. Nama yang diawali kata kunci
 * ditaruh di depan; selebihnya urutannya tetap seperti data aslinya.
 */
export function searchRegencies(
  regencies: readonly string[],
  query: string,
): string[] {
  const keyword = normalizeSearchText(query);
  if (!keyword) return [...regencies];

  const startsWithKeyword: string[] = [];
  const containsKeyword: string[] = [];
  for (const regency of regencies) {
    const name = normalizeSearchText(regency);
    if (stripRegionType(name).startsWith(keyword) || name.startsWith(keyword)) {
      startsWithKeyword.push(regency);
    } else if (name.includes(keyword)) {
      containsKeyword.push(regency);
    }
  }
  return [...startsWithKeyword, ...containsKeyword];
}

/** Mencari kabupaten/kota yang namanya sama persis dengan ketikan, tanpa peduli huruf besar-kecil. */
export function findRegencyByName(
  regencies: readonly string[],
  typedName: string,
): string | undefined {
  const name = normalizeSearchText(typedName);
  return regencies.find((regency) => normalizeSearchText(regency) === name);
}
