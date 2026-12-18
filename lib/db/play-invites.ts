import { and, desc, eq, gt, inArray, sql, type SQL } from "drizzle-orm";
import type { GameKind } from "@/lib/game/game-gates";
import { MAX_ROOM_PLAYERS, ROOM_LIFETIME_MS, type Room } from "@/lib/game/room";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import {
  boardKeySchema,
  checkBoardPost,
  GLOBAL_BOARD,
  type BoardKey,
  type BoardInviteRefusal,
} from "@/lib/play-board";
import { findPresetMessage } from "@/lib/play-invite-messages";
import {
  isRoomInvitable,
  type InvitableRoom,
  pickInviteRecipients,
  type PlayInviteCard,
} from "@/lib/play-invite";
import { db } from "./client";
import { getFriendshipStates } from "./friends";
import { isLanguageGroupMember } from "./language-groups";
import { loadPlayerCards } from "./player-cards";
import { deleteAbandonedTranscripts } from "./roleplay-transcripts";
import { insertRoom, type Transaction } from "./rooms";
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
  sentAt: playInvites.createdAt,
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

async function loadInvites(
  where: SQL,
  limit?: number,
): Promise<LoadedInvite[]> {
  const query = db
    .select(inviteColumns)
    .from(playInvites)
    .innerJoin(rooms, eq(rooms.id, playInvites.roomId))
    .where(and(where, sentRecently()))
    .orderBy(desc(playInvites.createdAt));
  const rows = await (limit ? query.limit(limit) : query);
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
      sentAt: row.sentAt.getTime(),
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
        sql`${playerCount} < ${MAX_ROOM_PLAYERS}`,
      ),
    );
  return row?.total ?? 0;
}

/** Kartu untuk satu Teman penerima, siap disiarkan ke channel Akunnya. */
export type InviteDelivery = { recipientId: string; card: PlayInviteCard };

export type SendInvitesResult =
  { ok: true; deliveries: InviteDelivery[] } | { ok: false };

type LockedRoom = {
  id: string;
  room: InvitableRoom & { languageCode: LanguageCode };
};

// Room dikunci sampai transaksi selesai, agar aturan Ajakan diperiksa dan ditulis tanpa diselip pemain yang masuk.
// Null bila Room tidak ada atau Pesan Siap Pakai bukan untuk bahasa Room ini.
async function lockRoomForInvite(
  transaction: Transaction,
  roomCode: string,
  messageId: string,
): Promise<LockedRoom | null> {
  const [row] = await transaction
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
  if (!row) return null;
  const languageCode = languageCodeSchema.parse(row.languageCode);
  if (!findPresetMessage(languageCode, messageId)) return null;
  const { id, ...room } = row;
  return {
    id,
    room: { ...room, languageCode, expiresAt: row.expiresAt.getTime() },
  };
}

/** Mengirim Ajakan Main ke Teman terpilih; Room dikunci agar aturan diperiksa dan ditulis sekaligus. */
export async function sendFriendInvites(
  senderId: string,
  roomCode: string,
  recipientIds: string[],
  messageId: string,
): Promise<SendInvitesResult> {
  const insertedIds = await db.transaction(async (transaction) => {
    const locked = await lockRoomForInvite(transaction, roomCode, messageId);
    if (!locked || !isRoomInvitable(locked.room, senderId, Date.now())) {
      return null;
    }

    const [states, invited] = await Promise.all([
      getFriendshipStates(senderId, recipientIds, transaction),
      transaction
        .select({ recipientId: playInvites.recipientId })
        .from(playInvites)
        .where(
          and(
            eq(playInvites.roomId, locked.id),
            inArray(playInvites.recipientId, recipientIds),
          ),
        ),
    ]);
    const recipients = pickInviteRecipients(
      recipientIds,
      new Set(recipientIds.filter((id) => states[id] === "friends")),
      new Set(
        invited.flatMap(({ recipientId }) =>
          recipientId ? [recipientId] : [],
        ),
      ),
    );
    if (recipients.length === 0) return [];
    const rows = await transaction
      .insert(playInvites)
      .values(
        recipients.map((recipientId) => ({
          roomId: locked.id,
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

/** Teman penerima dan Papan Ajakan yang memegang kartu sebuah Room, untuk mengabarkan bahwa Room itu sudah terisi. */
export async function listInviteAudience(
  roomCode: string,
): Promise<{ recipientIds: string[]; boardKeys: BoardKey[] }> {
  const rows = await db
    .selectDistinct({
      recipientId: playInvites.recipientId,
      boardKey: playInvites.boardKey,
    })
    .from(playInvites)
    .innerJoin(rooms, eq(rooms.id, playInvites.roomId))
    .where(eq(rooms.code, roomCode));
  return {
    recipientIds: rows.flatMap(({ recipientId }) =>
      recipientId ? [recipientId] : [],
    ),
    boardKeys: rows.flatMap(({ boardKey }) => {
      const parsed = boardKeySchema.safeParse(boardKey);
      return parsed.success ? [parsed.data] : [];
    }),
  };
}

// Papan hanya menampilkan kartu terbaru agar tetap ringkas.
const BOARD_CARD_LIMIT = 20;

/** Kartu terbaru di papan; isi Grup Bahasa hanya diberikan kepada anggotanya. */
export async function listBoardInvites(
  boardKey: BoardKey,
  viewerId: string,
): Promise<PlayInviteCard[]> {
  const canRead =
    boardKey === GLOBAL_BOARD ||
    (await isLanguageGroupMember(viewerId, boardKey));
  if (!canRead) return [];
  const invites = await loadInvites(
    eq(playInvites.boardKey, boardKey),
    BOARD_CARD_LIMIT,
  );
  return invites.map(({ card }) => card);
}

export type BoardPostResult =
  { ok: true } | { ok: false; reason: BoardInviteRefusal };

type BoardInviteInput = {
  senderId: string;
  roomCode: string;
  boardKey: BoardKey;
  messageId: string;
};

/** Mengirim Kartu Ajakan ke Papan Ajakan; pemeriksaan anti-spam dan penulisan berjalan dalam satu transaksi. */
export function postBoardInvite(
  input: BoardInviteInput,
): Promise<BoardPostResult> {
  return db.transaction((transaction) =>
    postBoardInviteWithin(transaction, input),
  );
}

class BoardPostRefused extends Error {
  constructor(readonly reason: BoardInviteRefusal) {
    super(reason);
  }
}

/** Membuat Room lalu memasang kartunya sekaligus; bila kartu ditolak, Room batal dibuat. */
export async function createRoomWithBoardInvite(
  newRoom: { game: GameKind; languageCode: LanguageCode; hostId: string },
  boardKey: BoardKey,
  messageId: string,
): Promise<
  { ok: true; room: Room } | { ok: false; reason: BoardInviteRefusal }
> {
  await deleteAbandonedTranscripts(Date.now());
  try {
    const room = await db.transaction(async (transaction) => {
      const created = await insertRoom(transaction, newRoom);
      const posted = await postBoardInviteWithin(transaction, {
        senderId: newRoom.hostId,
        roomCode: created.code,
        boardKey,
        messageId,
      });
      // Melempar membatalkan transaksi, termasuk Room yang baru dibuat.
      if (!posted.ok) throw new BoardPostRefused(posted.reason);
      return created;
    });
    return { ok: true, room };
  } catch (error) {
    if (error instanceof BoardPostRefused) {
      return { ok: false, reason: error.reason };
    }
    throw error;
  }
}

async function postBoardInviteWithin(
  transaction: Transaction,
  { senderId, roomCode, boardKey, messageId }: BoardInviteInput,
): Promise<BoardPostResult> {
  // Kiriman bersamaan dari Akun yang sama harus bergiliran agar aturan satu kartu aktif tidak terlewati.
  await transaction.execute(
    sql`SELECT pg_advisory_xact_lock(hashtext(${`kartu-papan:${senderId}`}))`,
  );
  const locked = await lockRoomForInvite(transaction, roomCode, messageId);
  if (!locked) return { ok: false, reason: "not-found" };

  const [isMember, boardCards] = await Promise.all([
    boardKey === GLOBAL_BOARD
      ? false
      : isLanguageGroupMember(senderId, boardKey, transaction),
    transaction
      .select({
        senderId: playInvites.senderId,
        roomId: playInvites.roomId,
        status: rooms.status,
        playerCount,
        expiresAt: rooms.expiresAt,
      })
      .from(playInvites)
      .innerJoin(rooms, eq(rooms.id, playInvites.roomId))
      .where(and(eq(playInvites.boardKey, boardKey), sentRecently())),
  ]);
  const refusal = checkBoardPost(
    {
      boardKey,
      senderId,
      isMember,
      roomId: locked.id,
      room: locked.room,
    },
    boardCards.map(({ senderId: cardSenderId, roomId, ...cardRoom }) => ({
      senderId: cardSenderId,
      roomId,
      room: { ...cardRoom, expiresAt: cardRoom.expiresAt.getTime() },
    })),
    Date.now(),
  );
  if (refusal) return { ok: false, reason: refusal };

  await transaction
    .insert(playInvites)
    .values({ roomId: locked.id, senderId, messageId, boardKey });
  return { ok: true };
}
