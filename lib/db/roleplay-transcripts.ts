import { and, asc, eq, lt } from "drizzle-orm";
import { ApiError } from "@/lib/api-response";
import type { TranscriptChunk } from "@/lib/game/roleplay-session-events";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import type { Correction } from "@/lib/tutor/correction";
import { db } from "./client";
import { getRoleplayCard, type RoleplayCard } from "./roleplay-cards";
import { roleplayTranscripts, roomPlayers, rooms } from "./schema";

export const ABANDONED_TRANSCRIPT_AGE_MS = 24 * 60 * 60 * 1000;

export type PairSessionRoom = {
  roomId: string;
  card: RoleplayCard;
  languageCode: LanguageCode;
};

// Sesi berpasangan hanya untuk pemain Room Ruang Peran yang kartunya sudah dipilih.
export async function requirePairSessionRoom(
  code: string,
  userId: string,
): Promise<PairSessionRoom> {
  const [row] = await db
    .select({ room: rooms, playerId: roomPlayers.userId })
    .from(rooms)
    .leftJoin(
      roomPlayers,
      and(eq(roomPlayers.roomId, rooms.id), eq(roomPlayers.userId, userId)),
    )
    .where(eq(rooms.code, code));
  if (!row || row.room.game !== "roleplay" || row.room.isBot) {
    throw new ApiError("not-found");
  }
  if (!row.playerId) throw new ApiError("forbidden");
  const card = row.room.cardId && (await getRoleplayCard(row.room.cardId));
  if (!card) throw new ApiError("conflict");
  return {
    roomId: row.room.id,
    card,
    languageCode: languageCodeSchema.parse(row.room.languageCode),
  };
}

export async function saveTranscriptChunk(
  roomId: string,
  userId: string,
  text: string,
): Promise<TranscriptChunk> {
  const [row] = await db
    .insert(roleplayTranscripts)
    .values({ roomId, userId, text })
    .returning({ id: roleplayTranscripts.id });
  return { id: row.id, speakerId: userId, text };
}

export async function saveChunkCorrection(
  chunkId: string,
  correction: Correction,
): Promise<void> {
  await db
    .update(roleplayTranscripts)
    .set({ correction })
    .where(eq(roleplayTranscripts.id, chunkId));
}

export type OwnTranscriptLine = {
  text: string;
  correction: Correction | null;
};

export async function listOwnTranscript(
  roomId: string,
  userId: string,
): Promise<OwnTranscriptLine[]> {
  return db
    .select({
      text: roleplayTranscripts.text,
      correction: roleplayTranscripts.correction,
    })
    .from(roleplayTranscripts)
    .where(
      and(
        eq(roleplayTranscripts.roomId, roomId),
        eq(roleplayTranscripts.userId, userId),
      ),
    )
    .orderBy(asc(roleplayTranscripts.createdAt));
}

// Setiap pemain menghapus transkripnya sendiri, agar pemain yang belum selesai tetap punya bahan laporannya.
export async function deleteOwnTranscript(
  roomId: string,
  userId: string,
): Promise<void> {
  await db
    .delete(roleplayTranscripts)
    .where(
      and(
        eq(roleplayTranscripts.roomId, roomId),
        eq(roleplayTranscripts.userId, userId),
      ),
    );
}

// Dijalankan setiap kali Room baru dibuat, sebagai pengganti cron untuk sesi yang ditinggalkan.
export async function deleteAbandonedTranscripts(now: number): Promise<void> {
  await db
    .delete(roleplayTranscripts)
    .where(
      lt(
        roleplayTranscripts.createdAt,
        new Date(now - ABANDONED_TRANSCRIPT_AGE_MS),
      ),
    );
}
