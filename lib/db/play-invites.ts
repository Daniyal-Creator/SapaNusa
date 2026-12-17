import { and, desc, eq, gt, inArray, sql, type SQL } from "drizzle-orm";
import { ROOM_LIFETIME_MS } from "@/lib/game/room";
import { languageCodeSchema } from "@/lib/languages";
import { findPresetMessage } from "@/lib/play-invite-messages";
import {
  isRoomInvitable,
  pickInviteRecipients,
  type PlayInviteCard,
} from "@/lib/play-invite";
import { db } from "./client";
import { getFriendshipStates } from "./friends";
import { loadPlayerCards } from "./player-cards";
import { playInvites, roomPlayers, rooms } from "./schema";

const playerCount =
  sql`(SELECT count(*) FROM ${roomPlayers} WHERE ${roomPlayers.roomId} = ${rooms.id})`.mapWith(
    Number,
  );

const inviteColumns = {
  id: playInvites.id,
  recipientId: playInvites.recipientId,
  senderId: playInvites.senderId,
  messageId: playInvites.messageId,
  roomCode: rooms.code,
  game: rooms.game,
  languageCode: rooms.languageCode,
  status: rooms.status,
  expiresAt: rooms.expiresAt,
  playerCount,
};

// Ajakan yang Room-nya sudah lewat umur tidak perlu dimuat lagi; kartunya pasti Kedaluwarsa.
function sentRecently(): SQL {
  return gt(playInvites.createdAt, new Date(Date.now() - ROOM_LIFETIME_MS));
}

type LoadedInvite = { recipientId: string | null; card: PlayInviteCard };

async function loadInvites(where: SQL): Promise<LoadedInvite[]> {
  const rows = await db
    .select(inviteColumns)
    .from(playInvites)
    .innerJoin(rooms, eq(rooms.id, playInvites.roomId))
    .where(and(where, sentRecently()))
    .orderBy(desc(playInvites.createdAt));
  const senders = await loadPlayerCards([
    ...new Set(rows.map(({ senderId }) => senderId)),
  ]);
  const senderOf = new Map(senders.map((sender) => [sender.id, sender]));
  return rows.flatMap((row) => {
    const sender = senderOf.get(row.senderId);
    if (!sender) return [];
    const card: PlayInviteCard = {
      id: row.id,
      roomCode: row.roomCode,
      game: row.game,
      languageCode: languageCodeSchema.parse(row.languageCode),
      messageId: row.messageId,
      sender,
      room: {
        status: row.status,
        playerCount: row.playerCount,
        expiresAt: row.expiresAt.getTime(),
      },
    };
    return { recipientId: row.recipientId, card };
  });
}

export async function listIncomingInvites(
  accountId: string,
): Promise<PlayInviteCard[]> {
  const invites = await loadInvites(eq(playInvites.recipientId, accountId));
  return invites.map(({ card }) => card);
}

/** Ajakan Main yang masih bisa dijawab, untuk badge Teman di navigasi. */
export async function countActiveIncomingInvites(
  accountId: string,
): Promise<number> {
  const [row] = await db
    .select({ total: sql`count(*)`.mapWith(Number) })
    .from(playInvites)
    .innerJoin(rooms, eq(rooms.id, playInvites.roomId))
    .where(
      and(
        eq(playInvites.recipientId, accountId),
        eq(rooms.status, "waiting"),
        gt(rooms.expiresAt, new Date()),
        sql`${playerCount} < 2`,
      ),
    );
  return row?.total ?? 0;
}

/** Kartu untuk satu Teman penerima, siap disiarkan ke channel Akunnya. */
export type InviteDelivery = { recipientId: string; card: PlayInviteCard };

export type SendInvitesResult =
  { ok: true; deliveries: InviteDelivery[] } | { ok: false };

/** Mengirim Ajakan Main ke Teman terpilih; Room dikunci agar aturan diperiksa dan ditulis sekaligus. */
export async function sendFriendInvites(
  senderId: string,
  roomCode: string,
  recipientIds: string[],
  messageId: string,
): Promise<SendInvitesResult> {
  const insertedIds = await db.transaction(async (transaction) => {
    const [room] = await transaction
      .select({
        id: rooms.id,
        hostId: rooms.hostId,
        status: rooms.status,
        expiresAt: rooms.expiresAt,
        isBot: rooms.isBot,
        languageCode: rooms.languageCode,
        playerCount,
      })
      .from(rooms)
      .where(eq(rooms.code, roomCode))
      .for("update");
    if (!room) return null;
    const languageCode = languageCodeSchema.parse(room.languageCode);
    const invitable = isRoomInvitable(
      { ...room, expiresAt: room.expiresAt.getTime() },
      senderId,
      Date.now(),
    );
    if (!invitable || !findPresetMessage(languageCode, messageId)) return null;

    const [states, invited] = await Promise.all([
      getFriendshipStates(senderId, recipientIds, transaction),
      transaction
        .select({ recipientId: playInvites.recipientId })
        .from(playInvites)
        .where(
          and(
            eq(playInvites.roomId, room.id),
            inArray(playInvites.recipientId, recipientIds),
          ),
        ),
    ]);
    const recipients = pickInviteRecipients(
      recipientIds,
      new Set(recipientIds.filter((id) => states[id] === "friends")),
      new Set(invited.map(({ recipientId }) => recipientId ?? "")),
    );
    if (recipients.length === 0) return [];
    const rows = await transaction
      .insert(playInvites)
      .values(
        recipients.map((recipientId) => ({
          roomId: room.id,
          senderId,
          messageId,
          recipientId,
        })),
      )
      .returning({ id: playInvites.id });
    return rows.map(({ id }) => id);
  });
  if (insertedIds === null) return { ok: false };
  const invites =
    insertedIds.length === 0
      ? []
      : await loadInvites(inArray(playInvites.id, insertedIds));
  return {
    ok: true,
    deliveries: invites.flatMap(({ recipientId, card }) =>
      recipientId ? [{ recipientId, card }] : [],
    ),
  };
}

/** Penerima Ajakan Main sebuah Room, untuk mengabarkan bahwa Room itu sudah terisi. */
export async function listInviteRecipients(
  roomCode: string,
): Promise<string[]> {
  const rows = await db
    .selectDistinct({ recipientId: playInvites.recipientId })
    .from(playInvites)
    .innerJoin(rooms, eq(rooms.id, playInvites.roomId))
    .where(eq(rooms.code, roomCode));
  return rows.flatMap(({ recipientId }) => (recipientId ? [recipientId] : []));
}
