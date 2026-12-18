import { and, eq, ne } from "drizzle-orm";
import { requireCurrentUserId } from "@/lib/auth";
import {
  tallyCardVotes,
  type CardChoiceResult,
} from "@/lib/game/roleplay-card-choice";
import type { LanguageCode } from "@/lib/languages";
import type { PlayerIdentity } from "@/lib/player";
import { getLevelProgress } from "@/lib/xp";
import { db } from "./client";
import { getTargetLanguageXp } from "./learning";
import { getRoleplayCards, type RoleplayCard } from "./roleplay-cards";
import { findRoom, type Transaction } from "./rooms";
import { profiles, roomPlayers, rooms } from "./schema";

export type CardVoteOutcome =
  | { status: "waiting" }
  | { status: "chosen"; choice: CardChoiceResult }
  | { status: "rejected" };

export async function findPartner(
  roomId: string,
  learnerId: string,
): Promise<PlayerIdentity | undefined> {
  const [partner] = await db
    .select({ id: profiles.id, nickname: profiles.nickname })
    .from(roomPlayers)
    .innerJoin(profiles, eq(profiles.id, roomPlayers.userId))
    .where(
      and(eq(roomPlayers.roomId, roomId), ne(roomPlayers.userId, learnerId)),
    );
  return partner;
}

// Room Ruang Peran milik pengguna saat ini, atau undefined bila ia bukan pemainnya.
async function findOwnRoleplayRoom(code: string) {
  const userId = await requireCurrentUserId();
  const room = await findRoom(code);
  if (room?.game !== "roleplay" || !room.playerIds.includes(userId)) return;
  return { userId, room };
}

// Kartu mengikuti Level terendah di Room, agar situasinya terjangkau kedua pemain.
async function offerCards(
  languageCode: LanguageCode,
  playerIds: string[],
): Promise<RoleplayCard[]> {
  const levels = await Promise.all(
    playerIds.map(
      async (playerId) =>
        getLevelProgress(await getTargetLanguageXp(playerId, languageCode))
          .level,
    ),
  );
  return getRoleplayCards(languageCode, Math.min(...levels));
}

export async function getRoomCardOffer(
  code: string,
): Promise<RoleplayCard[] | undefined> {
  const own = await findOwnRoleplayRoom(code);
  if (!own) return;
  return offerCards(own.room.languageCode, own.room.playerIds);
}

// Kartu yang sudah ditetapkan, untuk pemilih pertama yang bertanya ulang karena kabar Realtime terlewat.
async function readChoice(
  transaction: Transaction,
  roomId: string,
  cardId: string,
): Promise<CardChoiceResult> {
  const votes = await transaction
    .select({ cardVote: roomPlayers.cardVote })
    .from(roomPlayers)
    .where(eq(roomPlayers.roomId, roomId));
  const distinctVotes = new Set(votes.map(({ cardVote }) => cardVote));
  return { cardId, wasDrawn: distinctVotes.size > 1 };
}

// Pilihan disimpan per pemain; pemilih kedua yang menentukan kartu, di dalam kunci baris Room agar hanya diundi sekali.
export async function voteForRoomCard(
  code: string,
  cardId: string,
): Promise<CardVoteOutcome> {
  const own = await findOwnRoleplayRoom(code);
  if (!own) return { status: "rejected" };
  const offer = await offerCards(own.room.languageCode, own.room.playerIds);
  if (!offer.some(({ id }) => id === cardId)) return { status: "rejected" };

  return db.transaction(async (transaction) => {
    const [room] = await transaction
      .select({ id: rooms.id, cardId: rooms.cardId })
      .from(rooms)
      .where(eq(rooms.code, own.room.code))
      .for("update");
    if (!room) return { status: "rejected" };
    if (room.cardId) {
      const choice = await readChoice(transaction, room.id, room.cardId);
      return { status: "chosen", choice };
    }

    await transaction
      .update(roomPlayers)
      .set({ cardVote: cardId })
      .where(
        and(
          eq(roomPlayers.roomId, room.id),
          eq(roomPlayers.userId, own.userId),
        ),
      );
    const votes = await transaction
      .select({ cardVote: roomPlayers.cardVote })
      .from(roomPlayers)
      .where(eq(roomPlayers.roomId, room.id))
      .orderBy(roomPlayers.joinedAt);
    const choice = tallyCardVotes(
      votes.map(({ cardVote }) => cardVote),
      Math.random,
    );
    if (!choice) return { status: "waiting" };

    await transaction
      .update(rooms)
      .set({ cardId: choice.cardId, status: "playing" })
      .where(eq(rooms.id, room.id));
    return { status: "chosen", choice };
  });
}

export async function findRoomPartnerName(
  code: string,
): Promise<string | undefined> {
  const own = await findOwnRoleplayRoom(code);
  if (!own) return;
  const [room] = await db
    .select({ id: rooms.id })
    .from(rooms)
    .where(eq(rooms.code, own.room.code));
  return room && (await findPartner(room.id, own.userId))?.nickname;
}
