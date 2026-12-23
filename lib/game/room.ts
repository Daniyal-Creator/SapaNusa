import type { LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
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

// Tujuan kembali tamu Tautan Room; tidak berguna lebih lama dari umur Room itu sendiri.
export const ROOM_RETURN_COOKIE = "tujuan-room";
export const ROOM_RETURN_MAX_AGE_SECONDS = ROOM_LIFETIME_MS / 1000;

// Tujuan kembali juga dibawa lewat alamat onboarding, karena Akun lama belum onboarding sudah melewati /belajar.
export const ROOM_RETURN_PARAM = "tujuan";

const ROOM_PATH_PATTERN = /^\/main\/(?:adu-kosakata|ruang-peran)\/([^/]+)$/;

/** Kode Room dari alamat Room yang sah, atau null untuk alamat lain. */
export function findRoomCodeInPath(path: string): string | null {
  const code = path.match(ROOM_PATH_PATTERN)?.[1];
  return code && isValidRoomCode(code) ? code : null;
}

/** Alamat Room yang sah, atau null. Dipakai untuk tujuan kembali dari cookie, jadi alamat lain ditolak. */
export function findRoomPath(path: string | undefined): string | null {
  return path && findRoomCodeInPath(path) ? path : null;
}

// Pilihan kamera dibawa lewat alamat Room, karena pemain menyalakannya sebelum masuk.
export function roleplayRoomPath(code: string, isCameraOn: boolean): string {
  const path = ROOM_PATHS.roleplay(code);
  return isCameraOn ? `${path}?${CAMERA_PARAM}=${CAMERA_ON_VALUE}` : path;
}

// Kartu pilihan pemain Mode Solo dibawa lewat alamat sesi; tanpa kartu, sesi memakai kartu teratas untuk Level-nya.
export const SOLO_CARD_PARAM = "kartu";

export function soloRoleplayPath(
  languageCode: LanguageCode,
  cardId?: string,
): string {
  const path = `/main/ruang-peran/solo?${LANGUAGE_PARAM}=${languageCode}`;
  return cardId
    ? `${path}&${SOLO_CARD_PARAM}=${encodeURIComponent(cardId)}`
    : path;
}

export function roleplayReportPath(code: string): string {
  return `${ROOM_PATHS.roleplay(code)}/laporan`;
}
