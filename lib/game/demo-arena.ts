import type { DuelOutcome } from "./duel";
import type { DemoDuelState } from "./demo-duel";
import { findDemoIsland, type DemoIsland } from "./demo-language-groups";

export type ArenaBackdrop =
  | "sumatera"
  | "jawa"
  | "bali"
  | "nusa-tenggara"
  | "kalimantan"
  | "sulawesi"
  | "papua"
  | "umum";

// Latar per pulau; grup gabungan (Bali & Nusa Tenggara, Maluku & Papua) dipecah per bahasa di bawah.
const BACKDROP_BY_ISLAND: Record<DemoIsland, ArenaBackdrop> = {
  sumatera: "sumatera",
  jawa: "jawa",
  "bali-nusa-tenggara": "nusa-tenggara",
  kalimantan: "kalimantan",
  sulawesi: "sulawesi",
  "maluku-papua": "umum",
};

const BACKDROP_BY_LANGUAGE: Readonly<Record<string, ArenaBackdrop>> = {
  ban: "bali",
  pap: "papua",
};

/** Latar arena untuk satu bahasa; bahasa yang belum punya latar khusus memakai latar Umum. */
export function getArenaBackdrop(languageCode: string): ArenaBackdrop {
  const languageBackdrop = BACKDROP_BY_LANGUAGE[languageCode];
  if (languageBackdrop) return languageBackdrop;
  const island = findDemoIsland(languageCode);
  return island ? BACKDROP_BY_ISLAND[island] : "umum";
}

export function getArenaBackdropSources(backdrop: ArenaBackdrop) {
  return {
    desktop: `/demo-duel/latar/${backdrop}-desktop.webp`,
    phone: `/demo-duel/latar/${backdrop}-hp.webp`,
  };
}

/**
 * Siapa yang kena serang di akhir satu soal. Yang menjawab salah atau kehabisan waktu kena serang;
 * penyerangnya hanya ada bila lawannya menjawab benar.
 */
export type ArenaClash = {
  attacker: "player" | "nusa" | null;
  isPlayerHit: boolean;
  isNusaHit: boolean;
};

const NO_CLASH: ArenaClash = {
  attacker: null,
  isPlayerHit: false,
  isNusaHit: false,
};

export function getArenaClash(
  state: Pick<DemoDuelState, "phase" | "choices">,
  correctOptionIndex: number,
): ArenaClash {
  if (state.phase !== "reveal") return NO_CLASH;
  const isPlayerHit = state.choices.player !== correctOptionIndex;
  const isNusaHit = state.choices.nusa !== correctOptionIndex;
  if (isPlayerHit === isNusaHit) {
    return { attacker: null, isPlayerHit, isNusaHit };
  }
  return { attacker: isPlayerHit ? "nusa" : "player", isPlayerHit, isNusaHit };
}

export type NusaPose = "mikir" | "nyerang" | "kena" | "menang" | "kalah";

// Hasil dilihat dari sisi pemain: pemain menang berarti Nusa kalah.
const FINAL_POSE: Record<DuelOutcome, NusaPose> = {
  win: "kalah",
  lose: "menang",
  draw: "menang",
};

/** Pose Nusa mengikuti Panduan aset: mikir saat soal tampil, nyerang bila benar, kena bila salah. */
export function getNusaPose(
  state: Pick<DemoDuelState, "phase" | "choices">,
  correctOptionIndex: number,
  outcome: DuelOutcome,
): NusaPose {
  if (state.phase === "finished") return FINAL_POSE[outcome];
  if (state.phase === "answering") return "mikir";
  return state.choices.nusa === correctOptionIndex ? "nyerang" : "kena";
}

export const NUSA_POSES: readonly NusaPose[] = [
  "mikir",
  "nyerang",
  "kena",
  "menang",
  "kalah",
];

export function getNusaPoseSource(pose: NusaPose): string {
  return `/demo-duel/arena/nusa-${pose}.webp`;
}
