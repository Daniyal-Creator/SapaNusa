import type { LanguageCode } from "@/lib/languages";
import { getAchievementKey, type Achievement } from "./achievements";

// Urutan ini juga urutan pilihan di dialog bagikan; yang pertama terpilih otomatis.
export const SHARE_CARD_FORMATS = ["landscape", "story", "square"] as const;
export type ShareCardFormat = (typeof SHARE_CARD_FORMATS)[number];

export type ShareCardSize = {
  width: number;
  height: number;
};

// Landscape 1,91:1 (pratinjau link Facebook, LinkedIn, X), Story 9:16 dan unggahan feed 1:1 di WhatsApp dan Instagram.
export const SHARE_CARD_SIZES: Record<ShareCardFormat, ShareCardSize> = {
  landscape: { width: 1200, height: 628 },
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
};

// Alamat link bagikan belum ditentukan tim backend; tombol Salin link nonaktif selama nilainya null.
export const ACHIEVEMENT_SHARE_URL: string | null = null;

export const DEFAULT_SHARE_CARD_FORMAT: ShareCardFormat = SHARE_CARD_FORMATS[0];

export function getShareImageFileName(
  achievement: Achievement,
  languageCode: LanguageCode,
  format: ShareCardFormat,
): string {
  return `sapanusa-${languageCode}-${getAchievementKey(achievement)}-${format}.png`;
}

/** Skala agar kartu berukuran asli muat di lebar pratinjau tanpa mengubah tata letaknya. */
export function getPreviewScale(
  format: ShareCardFormat,
  previewWidth: number,
): number {
  return previewWidth / SHARE_CARD_SIZES[format].width;
}
