import { and, eq, ne } from "drizzle-orm";
import { requireCurrentUserId } from "@/lib/auth";
import type { GameKind } from "@/lib/game/game-gates";
import {
  checkRoomJoin,
  ROOM_LIFETIME_MS,
  type Room,
  type RoomJoinResult,
} from "@/lib/game/room";
import { generateRoomCode } from "@/lib/game/room-code";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import { db } from "./client";
import { deleteAbandonedTranscripts } from "./roleplay-transcripts";
import { roomPlayers, rooms } from "./schema";

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
/** Database biasa atau transaksi yang sedang berjalan, untuk fungsi yang dipakai di keduanya. */
export type DatabaseExecutor = Transaction | typeof db;
type RoomRow = typeof rooms.$inferSelect;

type NewRoom = {
  game: GameKind;
  languageCode: LanguageCode;
  hostId: string;
  cardId?: string;
  isBot?: boolean;
};

function toRoom(row: RoomRow, playerIds: string[]): Room {
  return {
    code: row.code,
    game: row.game,
    languageCode: languageCodeSchema.parse(row.languageCode),
    hostId: row.hostId,
    expiresAt: row.expiresAt.getTime(),
    isFinished: row.status === "finished",
    playerIds,
    cardId: row.cardId ?? undefined,
    isBot: row.isBot,
  };
}

async function readRoom(
  reader: Transaction | typeof db,
  code: string,
  { lockForUpdate = false } = {},
): Promise<{ row: RoomRow; room: Room } | undefined> {
  const query = reader.select().from(rooms).where(eq(rooms.code, code));
  const [row] = lockForUpdate ? await query.for("update") : await query;
  if (!row) return;

  const players = await reader
    .select({ userId: roomPlayers.userId })
    .from(roomPlayers)
    .where(eq(roomPlayers.roomId, row.id))
    .orderBy(roomPlayers.joinedAt);
  return {
    row,
    room: toRoom(
      row,
      players.map(({ userId }) => userId),
    ),
  };
}

// Kode baru diulang sampai unik; bentrok sangat jarang dengan 32^6 kemungkinan.
// Dipakai di dalam transaksi pemanggil, misalnya Cari Lawan yang memasukkan kedua pemain sekaligus.
export async function insertRoom(
  transaction: Transaction,
  { guestId, ...newRoom }: NewRoom & { guestId?: string },
): Promise<Room> {
  let row: RoomRow | undefined;
  while (!row) {
    [row] = await transaction
      .insert(rooms)
      .values({
        ...newRoom,
        code: generateRoomCode(Math.random),
        expiresAt: new Date(Date.now() + ROOM_LIFETIME_MS),
      })
      .onConflictDoNothing({ target: rooms.code })
      .returning();
  }
  const playerIds = guestId ? [newRoom.hostId, guestId] : [newRoom.hostId];
  await transaction
    .insert(roomPlayers)
    .values(playerIds.map((userId) => ({ roomId: row.id, userId })));
  return toRoom(row, playerIds);
}

export async function createRoom(newRoom: NewRoom): Promise<Room> {
  await deleteAbandonedTranscripts(Date.now());
  return db.transaction((transaction) => insertRoom(transaction, newRoom));
}

export async function findRoom(code: string): Promise<Room | undefined> {
  return (await readRoom(db, code))?.room;
}

// Memeriksa kode dari form Masuk dengan Kode tanpa memasukkan pemain.
export async function findJoinableRoom(input: string): Promise<RoomJoinResult> {
  const userId = await requireCurrentUserId();
  return checkRoomJoin(input, findRoom, Date.now(), userId);
}

/** Hasil masuk Room; isNewPlayer benar hanya saat permintaan ini yang menambahkan pemain. */
export type EnterRoomResult = RoomJoinResult & { isNewPlayer?: boolean };

// Memasukkan pengguna ke Room. Baris Room dikunci agar dua pemain yang masuk bersamaan tidak melebihi kapasitas.
export async function enterRoom(input: string): Promise<EnterRoomResult> {
  const userId = await requireCurrentUserId();
  return db.transaction(async (transaction) => {
    let roomRow: RoomRow | undefined;
    const result = await checkRoomJoin(
      input,
      async (code) => {
        const found = await readRoom(transaction, code, {
          lockForUpdate: true,
        });
        roomRow = found?.row;
        return found?.room;
      },
      Date.now(),
      userId,
    );
    if (!result.ok || !roomRow || result.room.playerIds.includes(userId)) {
      return result;
    }

    await transaction
      .insert(roomPlayers)
      .values({ roomId: roomRow.id, userId });
    const room = {
      ...result.room,
      playerIds: [...result.room.playerIds, userId],
    };
    return { ok: true, room, isNewPlayer: true };
  });
}

// Pembuat Room yang masih sendirian boleh mengubah Room Adu Kosakata-nya menjadi pertandingan melawan Bot Latihan.
export async function switchRoomToPracticeBot(code: string): Promise<boolean> {
  const userId = await requireCurrentUserId();
  return db.transaction(async (transaction) => {
    const found = await readRoom(transaction, code, { lockForUpdate: true });
    const canSwitch =
      found?.row.game === "duel" &&
      found.row.status === "waiting" &&
      found.row.hostId === userId &&
      found.room.playerIds.length === 1;
    if (!found || !canSwitch) return false;

    await transaction
      .update(rooms)
      .set({ isBot: true })
      .where(and(eq(rooms.id, found.row.id), eq(rooms.status, "waiting")));
    return true;
  });
}

// Ruang Tunggu Ruang Peran yang masih bisa diatur pembuatnya: belum dimulai dan kartu belum dipilih.
async function readHostedWaitingRoleplayRoom(
  transaction: Transaction,
  code: string,
  userId: string,
) {
  const found = await readRoom(transaction, code, { lockForUpdate: true });
  const isEditable =
    found?.row.game === "roleplay" &&
    found.row.status === "waiting" &&
    found.row.cardId === null &&
    found.row.hostId === userId;
  return isEditable ? found : undefined;
}

/** Pembuat Room mengganti bahasa Ruang Tunggu Ruang Peran-nya; teman yang sudah masuk ikut berganti. */
export async function changeWaitingRoomLanguage(
  code: string,
  languageCode: LanguageCode,
): Promise<boolean> {
  const userId = await requireCurrentUserId();
  return db.transaction(async (transaction) => {
    const found = await readHostedWaitingRoleplayRoom(
      transaction,
      code,
      userId,
    );
    if (!found) return false;
    await transaction
      .update(rooms)
      .set({ languageCode })
      .where(eq(rooms.id, found.row.id));
    return true;
  });
}

/** Mengeluarkan teman dari Ruang Tunggu saat pembuat Room pindah ke mode Solo atau Matchmaking. */
export async function removeWaitingRoomGuests(code: string): Promise<string[]> {
  const userId = await requireCurrentUserId();
  return db.transaction(async (transaction) => {
    const found = await readHostedWaitingRoleplayRoom(
      transaction,
      code,
      userId,
    );
    if (!found) return [];
    const guestIds = found.room.playerIds.filter((id) => id !== userId);
    if (guestIds.length === 0) return [];
    await transaction
      .delete(roomPlayers)
      .where(
        and(
          eq(roomPlayers.roomId, found.row.id),
          ne(roomPlayers.userId, userId),
        ),
      );
    return guestIds;
  });
}
