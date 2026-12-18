import { z } from "zod";
import { gameKindSchema } from "@/lib/game/game-gates";
import { MAX_ROOM_PLAYERS, type Room } from "@/lib/game/room";
import { languageCodeSchema } from "@/lib/languages";

const roomStatusSchema = z.enum(["waiting", "playing", "finished"]);
export type RoomStatus = z.infer<typeof roomStatusSchema>;

/** Keadaan Room yang cukup untuk menentukan status Kartu Ajakan; dibawa kartu sampai ke browser. */
export type InvitableRoom = {
  hostId: string;
  status: RoomStatus;
  playerCount: number;
  expiresAt: number;
  isBot: boolean;
};

export type InviteCardStatus = "active" | "full" | "started" | "expired";

/** Status tidak disimpan di database; selalu dihitung dari Room dan waktu sekarang. */
export function getInviteCardStatus(
  room: Pick<InvitableRoom, "status" | "playerCount" | "expiresAt">,
  now: number,
): InviteCardStatus {
  if (room.status === "finished") return "expired";
  if (room.status === "playing") return "started";
  if (room.playerCount >= MAX_ROOM_PLAYERS) return "full";
  if (now >= room.expiresAt) return "expired";
  return "active";
}

/** Hanya pembuat Room yang masih menunggu pemain kedua yang boleh mengajak; Room bot tidak punya kursi kosong. */
export function isRoomInvitable(
  room: InvitableRoom,
  senderId: string,
  now: number,
): boolean {
  return (
    room.hostId === senderId &&
    !room.isBot &&
    getInviteCardStatus(room, now) === "active"
  );
}

/** Teman terpilih yang belum memegang Ajakan Main aktif untuk Room yang sama, tanpa duplikat. */
export function pickInviteRecipients(
  selectedIds: string[],
  friendIds: ReadonlySet<string>,
  invitedIds: ReadonlySet<string>,
): string[] {
  return [...new Set(selectedIds)].filter(
    (id) => friendIds.has(id) && !invitedIds.has(id),
  );
}

// Kartu tiba di browser lewat broadcast, jadi bentuknya diperiksa sebelum ditampilkan.
export const playInviteCardSchema = z.object({
  id: z.string(),
  roomCode: z.string(),
  game: gameKindSchema,
  languageCode: languageCodeSchema,
  messageId: z.string(),
  sentAt: z.number(),
  sender: z.object({
    id: z.string(),
    nickname: z.string(),
    nusaOutfit: languageCodeSchema,
    photoUrl: z.string().nullable(),
    topLanguageXp: z.number(),
  }),
  room: z.object({
    status: roomStatusSchema,
    playerCount: z.number(),
    expiresAt: z.number(),
  }),
});

export type PlayInviteCard = z.infer<typeof playInviteCardSchema>;

// Nama event di channel Akun: Ajakan Main baru (membawa kartu), dan Room yang sudah terisi atau dimulai (membawa kodenya).
export const PLAY_INVITE_EVENT = "play-invite";
export const ROOM_TAKEN_EVENT = "room-taken";

export const roomTakenPayloadSchema = z.object({ roomCode: z.string() });

/** Kartu yang Room-nya sudah diambil pemain lain, agar berhenti menawarkan Gabung tanpa memuat ulang. */
export function markRoomTaken(
  card: PlayInviteCard,
  roomCode: string,
): PlayInviteCard {
  if (card.roomCode !== roomCode) return card;
  return { ...card, room: { ...card.room, playerCount: MAX_ROOM_PLAYERS } };
}

/** Apakah Akun ini boleh mengajak ke Room dari lapisan game saat ini. */
export function canInviteToRoomNow(room: Room, senderId: string): boolean {
  return isRoomInvitable(toInvitableRoom(room), senderId, Date.now());
}

function toInvitableRoom(room: Room): InvitableRoom {
  return {
    hostId: room.hostId,
    // Room yang belum selesai dan baru berisi satu pemain pasti masih menunggu.
    status: room.isFinished ? "finished" : "waiting",
    playerCount: room.playerIds.length,
    expiresAt: room.expiresAt,
    isBot: room.isBot ?? false,
  };
}
