import type { LanguageCode } from "@/lib/languages";

// "full" = Mode Lengkap (pelajaran, suara, semua game); "vocab" = Mode Kosakata (hanya Adu Kosakata, tanpa suara).
export type LanguageMode = "full" | "vocab";

type RegionalLanguageBase = {
  code: string;
  name: string;
  area: string;
  provinceIds: string[];
  greeting: string;
  meaning: string;
  fact: string;
};

export type RegionalLanguage =
  | (RegionalLanguageBase & { mode: "full"; code: LanguageCode })
  | (RegionalLanguageBase & { mode: "vocab" });

// shortcut: teks sapaan dan fakta di frontend; pindahkan ke database saat konten bahasa dikelola di sana.
export const REGIONAL_LANGUAGES: RegionalLanguage[] = [
  {
    code: "jv",
    mode: "full",
    name: "Jawa",
    area: "Jawa Tengah, DI Yogyakarta, Jawa Timur",
    provinceIds: ["jawa-tengah", "di-yogyakarta", "jawa-timur"],
    greeting: "Sugeng rawuh! Ayo sinau basa Jawa bareng.",
    meaning: "Selamat datang! Ayo belajar bahasa Jawa bersama.",
    fact: "Bahasa Jawa punya tingkat tutur ngoko dan krama. Krama dipakai untuk menghormati orang yang lebih tua.",
  },
  {
    code: "su",
    mode: "full",
    name: "Sunda",
    area: "Jawa Barat dan Banten",
    provinceIds: ["jawa-barat", "banten"],
    greeting: "Wilujeng sumping! Hayu urang diajar basa Sunda babarengan.",
    meaning: "Selamat datang! Ayo kita belajar bahasa Sunda bersama.",
    fact: "Bahasa Sunda punya undak usuk basa: lemes untuk bicara sopan dan loma untuk bicara akrab.",
  },
  {
    code: "min",
    mode: "vocab",
    name: "Minang",
    area: "Sumatera Barat",
    provinceIds: ["sumatera-barat"],
    greeting: "Salamaik datang! Ayo baraja baso Minang.",
    meaning: "Selamat datang! Ayo belajar bahasa Minang.",
    fact: "Bahasa Minang baru tersedia di Adu Kosakata, belum ada pelajaran dan suara.",
  },
  {
    code: "ban",
    mode: "vocab",
    name: "Bali",
    area: "Bali",
    provinceIds: ["bali"],
    greeting: "Om Swastiastu! Rahajeng rauh.",
    meaning: "Salam sejahtera! Selamat datang.",
    fact: "Bahasa Bali baru tersedia di Adu Kosakata, belum ada pelajaran dan suara.",
  },
];

export function findLanguageByProvince(
  languages: RegionalLanguage[],
  provinceId: string,
): RegionalLanguage | undefined {
  return languages.find(({ provinceIds }) => provinceIds.includes(provinceId));
}

export type FullModeLanguage = Extract<RegionalLanguage, { mode: "full" }>;

export const FULL_MODE_LANGUAGES = REGIONAL_LANGUAGES.filter(
  (language): language is FullModeLanguage => language.mode === "full",
);
