import type { ShareCardFormat } from "@/lib/achievement/share-card";
import type { DuelOutcome } from "@/lib/game/duel";
import type { LanguageCode } from "@/lib/languages";

// Alamat link bagikan hasil belum ditentukan tim backend; tombol Salin link nonaktif selama nilainya null.
export const DUEL_SHARE_URL: string | null = null;

export function getDuelShareFileName(
  languageCode: LanguageCode,
  outcome: DuelOutcome,
  format: ShareCardFormat,
): string {
  return `sapanusa-${languageCode}-adu-kosakata-${outcome}-${format}.png`;
}
