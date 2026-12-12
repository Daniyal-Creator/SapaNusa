// Bahasa yang diklik di peta landing ikut dibawa lewat Daftar/Masuk sampai onboarding.
// Dipisah dari data peta agar halaman akun tidak ikut memuat data semua bahasa.
export const LANGUAGE_QUERY_PARAM = "bahasa";

export function withPreferredLanguage(
  path: string,
  languageCode?: string | null,
): string {
  if (!languageCode) return path;
  const query = new URLSearchParams({ [LANGUAGE_QUERY_PARAM]: languageCode });
  return `${path}?${query}`;
}
