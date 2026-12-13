import {
  isLanguageCode,
  LANGUAGE_CODES,
  type LanguageCode,
} from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";

export const LEADERBOARD_PATH = "/peringkat";
export const LEADERBOARD_SIZE = 10;
const PODIUM_SIZE = 3;
const EMPTY_REGION = "—";

/** Saringan Papan Peringkat: semua Bahasa Target, atau satu bahasa Materi Lengkap. */
export type LeaderboardScope = "all" | LanguageCode;

export const LEADERBOARD_SCOPES: readonly LeaderboardScope[] = [
  "all",
  ...LANGUAGE_CODES,
];

export function parseLeaderboardScope(
  value: string | string[] | undefined,
): LeaderboardScope {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && isLanguageCode(candidate) ? candidate : "all";
}

export function getLeaderboardHref(scope: LeaderboardScope): string {
  return scope === "all"
    ? LEADERBOARD_PATH
    : `${LEADERBOARD_PATH}?${LANGUAGE_PARAM}=${scope}`;
}

export function formatRegion(
  regency: string | null,
  province: string | null,
): string {
  return regency || province || EMPTY_REGION;
}

/** Tiga slot podium (kosong berarti null) dan sisa baris untuk daftar. */
export function splitPodium<Row>(rows: Row[]): {
  podium: (Row | null)[];
  rest: Row[];
} {
  const podium = Array.from(
    { length: PODIUM_SIZE },
    (_, index) => rows[index] ?? null,
  );
  return { podium, rest: rows.slice(PODIUM_SIZE) };
}
