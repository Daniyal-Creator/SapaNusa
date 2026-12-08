import { and, asc, eq, gt, isNull, ne, sql } from "drizzle-orm";
import { canBeMatched } from "@/lib/game/matchmaking";
import type { LanguageCode } from "@/lib/languages";
import { getLevelProgress } from "@/lib/xp";
import { db } from "./client";
import { getTargetLanguageXp } from "./learning";
import { insertRoom, type Transaction } from "./rooms";
import { matchQueue, profiles, roomPlayers, rooms } from "./schema";

// Klien mencari ulang setiap 3 detik; baris yang lama tidak diperbarui berarti pemainnya sudah pergi.
const QUEUE_FRESHNESS_MS = 10_000;

export type MatchedOpponent = { name: string; level: number; area: string };

export type OpponentSearchResult =
  | { status: "searching" }
  | { status: "matched"; roomCode: string; opponent: MatchedOpponent };

type OpponentSearch = {
  userId: string;
  languageCode: LanguageCode;
  maxLevelGap: number;
};

async function describeOpponent(
  transaction: Transaction,
  roomCode: string,
  userId: string,
  languageCode: LanguageCode,
): Promise<MatchedOpponent> {
  const [opponent] = await transaction
    .select({
      id: profiles.id,
      name: profiles.nickname,
      area: profiles.province,
    })
    .from(roomPlayers)
    .innerJoin(rooms, eq(rooms.id, roomPlayers.roomId))
    .innerJoin(profiles, eq(profiles.id, roomPlayers.userId))
    .where(and(eq(rooms.code, roomCode), ne(roomPlayers.userId, userId)));
  const xp = await getTargetLanguageXp(opponent.id, languageCode, transaction);
  return {
    name: opponent.name,
    level: getLevelProgress(xp).level,
    area: opponent.area ?? "",
  };
}

// Pencarian satu bahasa dijalankan bergantian lewat advisory lock, jadi satu pemain tidak pernah masuk dua Room.
// SKIP LOCKED tidak dipakai: dua pemain yang mencari serempak akan saling melewati di setiap putaran.
export async function searchForOpponent({
  userId,
  languageCode,
  maxLevelGap,
}: OpponentSearch): Promise<OpponentSearchResult> {
  const level = getLevelProgress(
    await getTargetLanguageXp(userId, languageCode),
  ).level;

  return db.transaction(async (transaction) => {
    await transaction.execute(
      sql`select pg_advisory_xact_lock(hashtext(${`match_queue:${languageCode}`}))`,
    );
    const [own] = await transaction
      .select({ roomCode: matchQueue.roomCode })
      .from(matchQueue)
      .where(eq(matchQueue.userId, userId));
    if (own?.roomCode) {
      await transaction.delete(matchQueue).where(eq(matchQueue.userId, userId));
      return {
        status: "matched",
        roomCode: own.roomCode,
        opponent: await describeOpponent(
          transaction,
          own.roomCode,
          userId,
          languageCode,
        ),
      };
    }

    const search = { languageCode, level, maxLevelGap, searchedAt: new Date() };
    await transaction
      .insert(matchQueue)
      .values({ userId, ...search })
      .onConflictDoUpdate({ target: matchQueue.userId, set: search });

    const candidates = await transaction
      .select()
      .from(matchQueue)
      .where(
        and(
          ne(matchQueue.userId, userId),
          eq(matchQueue.languageCode, languageCode),
          isNull(matchQueue.roomCode),
          gt(matchQueue.searchedAt, new Date(Date.now() - QUEUE_FRESHNESS_MS)),
        ),
      )
      .orderBy(asc(matchQueue.searchedAt));
    const partner = candidates.find((candidate) =>
      canBeMatched({ level, maxLevelGap }, candidate),
    );
    if (!partner) return { status: "searching" };

    const room = await insertRoom(transaction, {
      game: "roleplay",
      languageCode,
      hostId: partner.userId,
      guestId: userId,
    });
    await transaction
      .update(matchQueue)
      .set({ roomCode: room.code })
      .where(eq(matchQueue.userId, partner.userId));
    await transaction.delete(matchQueue).where(eq(matchQueue.userId, userId));
    return {
      status: "matched",
      roomCode: room.code,
      opponent: await describeOpponent(
        transaction,
        room.code,
        userId,
        languageCode,
      ),
    };
  });
}

export async function leaveMatchQueue(userId: string): Promise<void> {
  await db.delete(matchQueue).where(eq(matchQueue.userId, userId));
}
