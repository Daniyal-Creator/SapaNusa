import { BASE_LEVEL_GAP } from "@/lib/game/matchmaking";
import type { RandomSource } from "@/lib/game/random";
import type { LanguageCode } from "@/lib/languages";

export type FoundOpponent = {
  id: string;
  name: string;
  level: number;
  area: string;
};

export type OpponentSearchRequest = {
  languageCode: LanguageCode;
  level: number;
  maxLevelGap: number;
};

// Antarmuka sama dengan versi akhir (antrean pencarian di server lewat Realtime); signal membatalkan pencarian.
export type OpponentSearcher = (
  request: OpponentSearchRequest,
  signal: AbortSignal,
) => Promise<FoundOpponent>;

// Pencarian biasa sengaja lebih lama dari 30 detik agar tawaran perluasan selalu terlihat.
const BASE_SEARCH_MS = 45_000;
const EXPANDED_SEARCH_MS = 2_500;

export const SIMULATED_OPPONENTS: Record<
  LanguageCode,
  Omit<FoundOpponent, "level">
> = {
  jv: { id: "sim-raka", name: "Raka", area: "Jawa Tengah" },
  su: { id: "sim-nining", name: "Nining", area: "Jawa Barat" },
};

// shortcut: lawan disimulasikan muncul setelah jeda dengan Level satu di atas pemain; hapus saat antrean Realtime dipasang.
export const simulatedOpponentSearch: OpponentSearcher = (
  { languageCode, level, maxLevelGap },
  signal,
) =>
  new Promise((resolve, reject) => {
    const delayMs =
      maxLevelGap > BASE_LEVEL_GAP ? EXPANDED_SEARCH_MS : BASE_SEARCH_MS;
    const timeoutId = setTimeout(
      () => resolve({ ...SIMULATED_OPPONENTS[languageCode], level: level + 1 }),
      delayMs,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timeoutId);
      reject(signal.reason);
    });
  });

// shortcut: pilihan kartu lawan diacak di server; ganti dengan pilihan lawan sungguhan dari room_players.
export function simulateOpponentCardChoice(
  cardIds: string[],
  random: RandomSource,
): string {
  return cardIds[Math.floor(random() * cardIds.length)];
}
