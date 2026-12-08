import { BOT_PLAYER_ID } from "./bot";
import {
  createDuel,
  reduceDuel,
  ROUND_DURATION_MS,
  type DuelState,
} from "./duel";

// Ronde seperti tersimpan di database. Waktu dalam milidetik epoch, menurut jam server.
export type StoredRound = {
  round: number;
  startedAt: number | null;
  winnerId: string | null;
  lockedIds: string[];
};

type PlayerPair = readonly [string, string];

function applyRound(
  state: DuelState,
  { lockedIds, winnerId, startedAt }: StoredRound,
  now: number,
): DuelState {
  let next = lockedIds.reduce(
    (current, playerId) =>
      reduceDuel(current, {
        type: "answer",
        playerId,
        isCorrect: false,
        elapsedMs: 0,
      }),
    state,
  );
  if (winnerId) {
    next = reduceDuel(next, {
      type: "answer",
      playerId: winnerId,
      isCorrect: true,
      elapsedMs: 0,
    });
  }
  const isPastDeadline =
    startedAt !== null && now - startedAt > ROUND_DURATION_MS;
  return isPastDeadline ? reduceDuel(next, { type: "timeout" }) : next;
}

// Menyusun ulang state pertandingan dari Ronde yang tersimpan dengan reducer yang sama dengan tampilan,
// sehingga server dan perangkat pemain memakai satu aturan Nyawa, Serangan, dan akhir pertandingan.
export function replayDuel(
  playerIds: PlayerPair,
  rounds: StoredRound[],
  now: number,
): DuelState {
  const startedRounds = rounds
    .filter(({ startedAt }) => startedAt !== null)
    .sort((first, second) => first.round - second.round);

  return startedRounds.reduce((state, storedRound, index) => {
    const current =
      index === 0 ? state : reduceDuel(state, { type: "next-round" });
    return applyRound(current, storedRound, now);
  }, createDuel(playerIds));
}

// Rencana jawaban Bot Latihan dibuat saat pertandingan dimulai, jadi bot tidak butuh proses server yang terus berjalan.
export type BotPlannedRound = StoredRound & {
  botAnswerMs: number | null;
  botIsCorrect: boolean | null;
};

// Menerapkan jawaban bot bila waktunya sudah tiba dan Ronde masih terbuka baginya.
export function settleBotAnswer<T extends BotPlannedRound>(
  round: T,
  now: number,
): T {
  const { startedAt, botAnswerMs, botIsCorrect, winnerId, lockedIds } = round;
  const isDue =
    startedAt !== null &&
    botAnswerMs !== null &&
    now - startedAt >= botAnswerMs;
  if (!isDue || winnerId !== null || lockedIds.includes(BOT_PLAYER_ID)) {
    return round;
  }
  return botIsCorrect
    ? { ...round, winnerId: BOT_PLAYER_ID }
    : { ...round, lockedIds: [...lockedIds, BOT_PLAYER_ID] };
}
