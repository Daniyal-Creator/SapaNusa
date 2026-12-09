import type { LanguageCode } from "@/lib/languages";
import type { GameKind } from "./game-gates";
import { isValidRoomCode, normalizeRoomCode } from "./room-code";

export const ROOM_LIFETIME_MS = 30 * 60 * 1000;
export const MAX_ROOM_PLAYERS = 2;

// Pilihan kamera dari Cari Lawan dibawa ke sesi Ruang Peran lewat alamat.
export const CAMERA_PARAM = "kamera";
export const CAMERA_ON_VALUE = "nyala";

export type Room = {
  code: string;
  game: GameKind;
  languageCode: LanguageCode;
  hostId: string;
  expiresAt: number;
  isFinished: boolean;
  // Pemain yang sudah masuk, termasuk pembuat Room.
  playerIds: string[];
  // Kartu Roleplay terpilih, hanya untuk Room Ruang Peran.
  cardId?: string;
  // True untuk Bot Latihan atau Mode Latihan Solo.
  isBot?: boolean;
};

export type RoleplayOutcome = "completed" | "forfeited";

export type RoomJoinError = "invalid" | "not-found" | "expired" | "full";

export type RoomJoinResult =
  { ok: true; room: Room } | { ok: false; error: RoomJoinError };

// Menentukan apakah kode dari pemain bisa dipakai masuk; findRoom disuntikkan agar aturan ini bisa dites tanpa database.
// Pemain yang sudah ada di Room selalu boleh kembali, misalnya setelah memuat ulang halaman.
export async function checkRoomJoin(
  input: string,
  findRoom: (code: string) => Promise<Room | undefined>,
  now: number,
  userId: string,
): Promise<RoomJoinResult> {
  const code = normalizeRoomCode(input);
  if (!isValidRoomCode(code)) return { ok: false, error: "invalid" };

  const room = await findRoom(code);
  if (!room) return { ok: false, error: "not-found" };
  if (room.playerIds.includes(userId)) return { ok: true, room };
  if (room.isFinished || now >= room.expiresAt) {
    return { ok: false, error: "expired" };
  }
  if (room.playerIds.length >= MAX_ROOM_PLAYERS) {
    return { ok: false, error: "full" };
  }
  return { ok: true, room };
}

// Nama channel Realtime sebuah Room; policy RLS di database memakai bentuk yang sama.
export function roomTopic(code: string): string {
  return `room:${code}`;
}

export const ROOM_PATHS: Record<GameKind, (code: string) => string> = {
  duel: (code) => `/main/adu-kosakata/${code}`,
  roleplay: (code) => `/main/ruang-peran/${code}`,
};

// Pilihan kamera dibawa lewat alamat Room, karena pemain menyalakannya sebelum masuk.
export function roleplayRoomPath(code: string, isCameraOn: boolean): string {
  const path = ROOM_PATHS.roleplay(code);
  return isCameraOn ? `${path}?${CAMERA_PARAM}=${CAMERA_ON_VALUE}` : path;
}

export function roleplayReportPath(code: string): string {
  return `${ROOM_PATHS.roleplay(code)}/laporan`;
}
