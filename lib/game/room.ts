import type { LanguageCode } from "@/lib/languages";
import type { PeerRating } from "./peer-rating";
import type { GameKind } from "./game-gates";
import { isValidRoomCode, normalizeRoomCode } from "./room-code";

export const ROOM_LIFETIME_MS = 30 * 60 * 1000;

// Pilihan kamera dari Cari Lawan dibawa ke sesi Ruang Peran lewat alamat.
export const CAMERA_PARAM = "kamera";
export const CAMERA_ON_VALUE = "nyala";

export type Room = {
  code: string;
  game: GameKind;
  languageCode: LanguageCode;
  hostId: string;
  expiresAt: number;
  // Kartu Roleplay terpilih, hanya untuk Room Ruang Peran.
  cardId?: string;
  // True untuk Bot Latihan atau Mode Latihan Solo.
  isBot?: boolean;
  result?: RoleplayResult;
};

export type RoleplayOutcome = "completed" | "forfeited";

// Ringkasan sesi Ruang Peran milik pemain, dibaca Laporan Koreksi.
export type RoleplayResult = {
  outcome: RoleplayOutcome;
  goalsCompleted: number;
  ownLines: string[];
  correctionCount: number;
  warningCount: number;
  // Penilaian Sesama untuk lawan; tidak pernah ditampilkan ke lawan.
  peerRating?: PeerRating;
  isSavedToProfile?: boolean;
};

export type RoomJoinError = "invalid" | "not-found" | "expired";

export type RoomJoinResult =
  { ok: true; room: Room } | { ok: false; error: RoomJoinError };

// Menentukan apakah kode dari pemain bisa dipakai masuk; findRoom disuntikkan agar aturan ini bisa dites tanpa database.
export async function checkRoomJoin(
  input: string,
  findRoom: (code: string) => Promise<Room | undefined>,
  now: number,
): Promise<RoomJoinResult> {
  const code = normalizeRoomCode(input);
  if (!isValidRoomCode(code)) return { ok: false, error: "invalid" };

  const room = await findRoom(code);
  if (!room) return { ok: false, error: "not-found" };
  if (now >= room.expiresAt) return { ok: false, error: "expired" };
  return { ok: true, room };
}

export const ROOM_PATHS: Record<GameKind, (code: string) => string> = {
  duel: (code) => `/main/adu-kosakata/${code}`,
  roleplay: (code) => `/main/ruang-peran/${code}`,
};
