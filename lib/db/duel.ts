import { and, asc, eq, isNull } from "drizzle-orm";
import { ApiError } from "@/lib/api-response";
import { BOT_PLAYER_ID, planBotAnswer } from "@/lib/game/bot";
import { isLocked, reduceDuel, type DuelState } from "@/lib/game/duel";
import {
  DUEL_EVENTS,
  type DuelProgress,
  type MatchEnd,
  type RoundStart,
} from "@/lib/game/duel-events";
import { buildMatchEnd } from "@/lib/game/duel-match-end";
import { buildDuelQuestions, getPromptWord } from "@/lib/game/duel-questions";
import { replayDuel, settleBotAnswer } from "@/lib/game/duel-rounds";
import { languageCodeSchema } from "@/lib/languages";
import type { RealtimeEvent } from "@/lib/realtime/broadcast";
import { getLevelProgress } from "@/lib/xp";
import { db } from "./client";
import { awardXp } from "./progress";
import { getTargetLanguageXp } from "./learning";
import { duelRounds, roomPlayers, rooms } from "./schema";
import { getVocabulary } from "./vocabulary";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type RoundRow = typeof duelRounds.$inferSelect;
type RoomRow = typeof rooms.$inferSelect;

// Event dikirim setelah transaksi selesai, agar pemain tidak menerima kabar dari perubahan yang batal.
export type DuelOutcome<T> = { response: T; events: RealtimeEvent[] };

type LockedDuel = {
  room: RoomRow;
  playerIds: [string, string];
  humanIds: string[];
  rounds: RoundRow[];
};

function toRoundStart(row: RoundRow): RoundStart {
  const { round, direction, prompt, options, botAnswerMs } = row;
  return botAnswerMs === null
    ? { round, direction, prompt, options }
    : { round, direction, prompt, options, botAnswerMs };
}

function toStoredRound({ startedAt, ...row }: RoundRow) {
  return { ...row, startedAt: startedAt?.getTime() ?? null };
}

function replayRounds(duel: LockedDuel, now: number): DuelState {
  return replayDuel(duel.playerIds, duel.rounds.map(toStoredRound), now);
}

function roundResultEvent(
  row: RoundRow,
  winnerId: string | null,
): RealtimeEvent {
  return {
    name: DUEL_EVENTS.roundResult,
    payload: {
      round: row.round,
      winnerId,
      correctOptionIndex: row.correctOptionIndex,
    },
  };
}

function roundLockedEvent(round: number, playerId: string): RealtimeEvent {
  return { name: DUEL_EVENTS.roundLocked, payload: { round, playerId } };
}

// Event setelah satu Ronde berubah: kunci pemain yang salah, lalu hasil Ronde bila Ronde sudah selesai.
function describeRoundChange(
  duel: LockedDuel,
  before: RoundRow,
  after: RoundRow,
  now: number,
): RealtimeEvent[] {
  const newlyLocked = after.lockedIds.filter(
    (id) => !before.lockedIds.includes(id),
  );
  const events = newlyLocked.map((id) => roundLockedEvent(after.round, id));
  if (after.winnerId && !before.winnerId) {
    return [...events, roundResultEvent(after, after.winnerId)];
  }
  const isRoundOver = replayRounds(duel, now).phase !== "answering";
  return isRoundOver && newlyLocked.length > 0
    ? [...events, roundResultEvent(after, null)]
    : events;
}

// Jawaban Bot Latihan yang waktunya sudah tiba disimpan dulu, sebelum permintaan pemain dinilai.
async function settleBot(
  transaction: Transaction,
  duel: LockedDuel,
  now: number,
): Promise<RealtimeEvent[]> {
  if (!duel.room.isBot) return [];
  const events: RealtimeEvent[] = [];

  for (const [index, row] of duel.rounds.entries()) {
    const stored = toStoredRound(row);
    const settled = settleBotAnswer(stored, now);
    if (settled === stored) continue;
    const [updated] = await transaction
      .update(duelRounds)
      .set({ winnerId: settled.winnerId, lockedIds: settled.lockedIds })
      .where(
        and(eq(duelRounds.roomId, row.roomId), eq(duelRounds.round, row.round)),
      )
      .returning();
    duel.rounds[index] = updated;
    events.push(...describeRoundChange(duel, row, updated, now));
  }
  return events;
}

// Baris Room dikunci sehingga jawaban dan pergantian Ronde dari dua pemain diproses satu per satu.
async function lockDuel(
  transaction: Transaction,
  code: string,
  userId: string,
  now: number,
): Promise<{ duel: LockedDuel; botEvents: RealtimeEvent[] }> {
  const [room] = await transaction
    .select()
    .from(rooms)
    .where(and(eq(rooms.code, code), eq(rooms.game, "duel")))
    .for("update");
  if (!room) throw new ApiError("not-found");

  const players = await transaction
    .select({ userId: roomPlayers.userId })
    .from(roomPlayers)
    .where(eq(roomPlayers.roomId, room.id))
    .orderBy(asc(roomPlayers.joinedAt));
  const humanIds = players.map((player) => player.userId);
  if (!humanIds.includes(userId)) throw new ApiError("forbidden");

  const rounds = await transaction
    .select()
    .from(duelRounds)
    .where(eq(duelRounds.roomId, room.id))
    .orderBy(asc(duelRounds.round));
  const [firstId, secondId = BOT_PLAYER_ID] = room.isBot
    ? [humanIds[0]]
    : humanIds;
  const duel = {
    room,
    playerIds: [firstId, secondId],
    humanIds,
    rounds,
  } satisfies LockedDuel;
  return { duel, botEvents: await settleBot(transaction, duel, now) };
}

async function describeMatchEnd(
  duel: LockedDuel,
  state: DuelState,
): Promise<MatchEnd> {
  const vocabulary = await getVocabulary(
    languageCodeSchema.parse(duel.room.languageCode),
  );
  return buildMatchEnd(state, duel.humanIds, (round) =>
    vocabulary.find(
      ({ word }) => word === duel.rounds[round - 1]?.vocabularyWord,
    ),
  );
}

async function finishDuel(
  transaction: Transaction,
  duel: LockedDuel,
  matchEnd: MatchEnd,
): Promise<void> {
  await transaction
    .update(rooms)
    .set({ status: "finished" })
    .where(eq(rooms.id, duel.room.id));

  for (const [userId, { outcome, xp }] of Object.entries(matchEnd.results)) {
    await transaction
      .update(roomPlayers)
      .set({ result: outcome })
      .where(
        and(
          eq(roomPlayers.roomId, duel.room.id),
          eq(roomPlayers.userId, userId),
        ),
      );
    await awardXp(transaction, {
      userId,
      languageCode: duel.room.languageCode,
      source: outcome === "win" ? "duel_win" : "duel_lose",
      amount: xp,
      referenceId: duel.room.code,
    });
  }
}

async function currentProgress(
  duel: LockedDuel,
  state: DuelState,
): Promise<DuelProgress> {
  if (duel.room.status === "finished") {
    return { matchEnd: await describeMatchEnd(duel, state) };
  }
  return { round: toRoundStart(duel.rounds[state.roundNumber - 1]) };
}

async function insertRounds(
  transaction: Transaction,
  duel: LockedDuel,
  now: Date,
): Promise<RoundRow[]> {
  const vocabulary = await getVocabulary(
    languageCodeSchema.parse(duel.room.languageCode),
  );
  // Kecepatan dan ketepatan bot mengikuti Level pemain di bahasa Room ini.
  const botLevel = duel.room.isBot
    ? getLevelProgress(
        await getTargetLanguageXp(
          duel.humanIds[0],
          duel.room.languageCode,
          transaction,
        ),
      ).level
    : null;

  const rows = buildDuelQuestions(vocabulary, Math.random).map(
    (question, index) => {
      const botPlan =
        botLevel === null ? null : planBotAnswer(botLevel, Math.random);
      return {
        roomId: duel.room.id,
        round: index + 1,
        vocabularyWord: question.entry.word,
        direction: question.direction,
        prompt: getPromptWord(question),
        options: question.options,
        correctOptionIndex: question.correctOptionIndex,
        startedAt: index === 0 ? now : null,
        botAnswerMs: botPlan && Math.round(botPlan.delayMs),
        botIsCorrect: botPlan && botPlan.isCorrect,
      };
    },
  );
  return transaction.insert(duelRounds).values(rows).returning();
}

// Memulai pertandingan saat lawan (teman atau Bot Latihan) sudah ada. Dipanggil kedua pemain; hanya yang pertama membuat soal.
export async function startDuel(
  code: string,
  userId: string,
): Promise<DuelOutcome<DuelProgress>> {
  return db.transaction(async (transaction) => {
    const now = new Date();
    const { duel, botEvents } = await lockDuel(
      transaction,
      code,
      userId,
      now.getTime(),
    );
    if (duel.room.status !== "waiting") {
      return {
        response: await currentProgress(
          duel,
          replayRounds(duel, now.getTime()),
        ),
        events: botEvents,
      };
    }
    if (!duel.room.isBot && duel.humanIds.length < 2) {
      throw new ApiError("conflict");
    }

    const inserted = await insertRounds(transaction, duel, now);
    await transaction
      .update(rooms)
      .set({ status: "playing" })
      .where(eq(rooms.id, duel.room.id));
    const firstRound = toRoundStart(inserted[0]);
    return {
      response: { round: firstRound },
      events: [{ name: DUEL_EVENTS.roundStart, payload: firstRound }],
    };
  });
}

// Jawaban dinilai server dengan jam server. Pemenang Ronde ditulis sekali: Room terkunci, jadi hanya jawaban benar pertama yang tercatat.
export async function answerDuelRound(
  code: string,
  userId: string,
  round: number,
  optionIndex: number,
): Promise<DuelOutcome<{ isCorrect: boolean }>> {
  return db.transaction(async (transaction) => {
    const now = Date.now();
    const { duel, botEvents } = await lockDuel(transaction, code, userId, now);
    const state = replayRounds(duel, now);
    const canAnswer =
      duel.room.status === "playing" &&
      state.roundNumber === round &&
      state.phase === "answering" &&
      !isLocked(state, userId);
    if (!canAnswer) throw new ApiError("conflict");

    const before = duel.rounds[round - 1];
    const isCorrect = optionIndex === before.correctOptionIndex;
    const [after] = await transaction
      .update(duelRounds)
      .set(
        isCorrect
          ? { winnerId: userId }
          : { lockedIds: [...before.lockedIds, userId] },
      )
      .where(
        and(eq(duelRounds.roomId, duel.room.id), eq(duelRounds.round, round)),
      )
      .returning();
    duel.rounds[round - 1] = after;

    return {
      response: { isCorrect },
      events: [...botEvents, ...describeRoundChange(duel, before, after, now)],
    };
  });
}

// Pindah ke Ronde berikutnya atau menutup pertandingan. Kedua pemain memanggilnya setelah Ronde selesai; aman diulang.
export async function advanceDuel(
  code: string,
  userId: string,
  finishedRound: number,
): Promise<DuelOutcome<DuelProgress>> {
  return db.transaction(async (transaction) => {
    const now = new Date();
    const { duel, botEvents } = await lockDuel(
      transaction,
      code,
      userId,
      now.getTime(),
    );
    const state = replayRounds(duel, now.getTime());

    if (duel.room.status !== "playing" || state.roundNumber > finishedRound) {
      return {
        response: await currentProgress(duel, state),
        events: botEvents,
      };
    }
    if (state.phase === "answering") throw new ApiError("conflict");

    const next = reduceDuel(state, { type: "next-round" });
    if (next.phase === "finished") {
      const matchEnd = await describeMatchEnd(duel, next);
      await finishDuel(transaction, duel, matchEnd);
      return {
        response: { matchEnd },
        events: [
          ...botEvents,
          { name: DUEL_EVENTS.matchEnd, payload: matchEnd },
        ],
      };
    }

    const [started] = await transaction
      .update(duelRounds)
      .set({ startedAt: now })
      .where(
        and(
          eq(duelRounds.roomId, duel.room.id),
          eq(duelRounds.round, next.roundNumber),
          isNull(duelRounds.startedAt),
        ),
      )
      .returning();
    const roundStart = toRoundStart(started);
    return {
      response: { round: roundStart },
      events: [
        ...botEvents,
        { name: DUEL_EVENTS.roundStart, payload: roundStart },
      ],
    };
  });
}

// Menyimpan jawaban Bot Latihan yang sudah jatuh tempo; dipanggil perangkat pemain pada waktu rencana bot.
export async function settleDuelBot(
  code: string,
  userId: string,
): Promise<RealtimeEvent[]> {
  return db.transaction(async (transaction) => {
    const { botEvents } = await lockDuel(transaction, code, userId, Date.now());
    return botEvents;
  });
}

// shortcut: klaim lawan terputus dipercaya tanpa bukti, karena Presence hanya terlihat oleh perangkat pemain. Tambahkan detak dari server bila ada penyalahgunaan.
export async function forfeitDuelOpponent(
  code: string,
  userId: string,
): Promise<DuelOutcome<{ matchEnd: MatchEnd }>> {
  return db.transaction(async (transaction) => {
    const now = Date.now();
    const { duel } = await lockDuel(transaction, code, userId, now);
    if (duel.room.isBot || duel.room.status !== "playing") {
      throw new ApiError("conflict");
    }

    const loserId = duel.humanIds.find((id) => id !== userId) ?? userId;
    const state = replayRounds(duel, now);
    const matchEnd = await describeMatchEnd(duel, {
      ...state,
      health: { ...state.health, [loserId]: 0 },
    });
    // Pemain yang meninggalkan pertandingan dianggap menyerah dan tidak mendapat XP.
    matchEnd.results[loserId] = { ...matchEnd.results[loserId], xp: 0 };
    await finishDuel(transaction, duel, matchEnd);
    return {
      response: { matchEnd },
      events: [{ name: DUEL_EVENTS.matchEnd, payload: matchEnd }],
    };
  });
}
