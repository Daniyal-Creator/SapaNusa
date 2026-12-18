export type UnitTheme = "greeting" | "family" | "food" | "pattern";

// Judul unit belum punya kolom tema di database, jadi tema ditebak dari kata kunci judul.
const THEME_KEYWORDS: readonly {
  theme: UnitTheme;
  keywords: readonly string[];
}[] = [
  { theme: "greeting", keywords: ["salam", "kenal", "sapa"] },
  { theme: "family", keywords: ["keluarga", "kerabat"] },
  { theme: "food", keywords: ["makan", "minum", "masak", "kuliner"] },
];

const FALLBACK_THEME: UnitTheme = "pattern";

export function getUnitTheme(unitTitle: string): UnitTheme {
  const normalizedTitle = unitTitle.toLowerCase();
  const match = THEME_KEYWORDS.find(({ keywords }) =>
    keywords.some((keyword) => normalizedTitle.includes(keyword)),
  );
  return match?.theme ?? FALLBACK_THEME;
}

export const UNIT_THEMES: readonly UnitTheme[] = [
  "greeting",
  "family",
  "food",
  "pattern",
];

export type BackdropTone = {
  /** Cahaya langit di belakang jalur. */
  glow: string;
  /** Kabut tipis di kaki langit. */
  haze: string;
  /** Warna siluet bangunan Nusantara di cakrawala. */
  horizon: string;
};

// Setiap tema memakai token warna SapaNusa agar pergantian nuansa tetap senada dengan dashboard.
const BACKDROP_TONES: Record<UnitTheme, BackdropTone> = {
  greeting: {
    glow: "var(--color-gold-light)",
    haze: "var(--color-highlight)",
    horizon: "var(--color-border-deco)",
  },
  family: {
    glow: "var(--color-bronze-light)",
    haze: "var(--color-surface-strong)",
    horizon: "var(--color-bronze)",
  },
  food: {
    glow: "var(--color-paddy-light)",
    haze: "var(--color-surface-strong)",
    horizon: "var(--color-paddy)",
  },
  pattern: {
    glow: "var(--color-highlight)",
    haze: "var(--color-surface)",
    horizon: "var(--color-teal)",
  },
};

export function getBackdropTone(theme: UnitTheme): BackdropTone {
  return BACKDROP_TONES[theme];
}
