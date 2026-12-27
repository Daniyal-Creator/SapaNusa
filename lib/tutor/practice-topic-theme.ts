import { getBackdropTone, type UnitTheme } from "@/lib/unit-theme";

/** Tema kartu topik Latihan: tema unit, ditambah "free" untuk topik pilihan Nusa. */
export type PracticeTopicTheme = UnitTheme | "free";

export type PracticeTopicTone = {
  /** Warna aksen tema untuk label dan bingkai kartu saat disorot. */
  ink: string;
};

// Topik bebas tidak terikat unit, jadi diberi nuansa sendiri yang berbeda dari semua tema unit.
const FREE_TOPIC_TONE: PracticeTopicTone = {
  ink: "var(--color-plum)",
};

export function getPracticeTopicTone(
  theme: PracticeTopicTheme,
): PracticeTopicTone {
  if (theme === "free") return FREE_TOPIC_TONE;
  return { ink: getBackdropTone(theme).horizon };
}

// Ilustrasi adegan tiap tema; perbandingan sisinya mengikuti bingkai gambar di kartu topik.
const TOPIC_IMAGES: Record<PracticeTopicTheme, string> = {
  greeting: "/images/latihan-ai/ilustrasi-salam.webp",
  family: "/images/latihan-ai/ilustrasi-keluarga.webp",
  food: "/images/latihan-ai/ilustrasi-makanan.webp",
  pattern: "/images/latihan-ai/ilustrasi-kawung.webp",
  free: "/images/latihan-ai/ilustrasi-bebas.webp",
};

export function getPracticeTopicImage(theme: PracticeTopicTheme): string {
  return TOPIC_IMAGES[theme];
}
