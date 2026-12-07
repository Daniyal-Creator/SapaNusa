import { io } from "next/cache";
import type { GameKind } from "@/lib/game/game-gates";
import {
  checkRoomJoin,
  ROOM_LIFETIME_MS,
  type RoleplayResult,
  type Room,
} from "@/lib/game/room";
import { generateRoomCode } from "@/lib/game/room-code";
import type { LanguageCode } from "@/lib/languages";
import { EXPIRED_DEMO_ROOM } from "./fixtures";

type RoomStore = Map<string, Room>;

const globalForRooms = globalThis as typeof globalThis & {
  sapanusaRooms?: RoomStore;
};

// shortcut: Room disimpan di memori server dan hilang saat server dimulai ulang; ganti dengan tabel rooms lewat Drizzle.
// Disimpan di globalThis agar tidak terhapus saat modul dimuat ulang di mode dev.
function getStore(): RoomStore {
  globalForRooms.sapanusaRooms ??= new Map([
    [EXPIRED_DEMO_ROOM.code, EXPIRED_DEMO_ROOM],
  ]);
  return globalForRooms.sapanusaRooms;
}

type NewRoom = {
  game: GameKind;
  languageCode: LanguageCode;
  hostId: string;
  cardId?: string;
  isBot?: boolean;
};

export async function createRoom(newRoom: NewRoom): Promise<Room> {
  const store = getStore();
  let code = generateRoomCode(Math.random);
  while (store.has(code)) code = generateRoomCode(Math.random);

  const room: Room = {
    ...newRoom,
    code,
    expiresAt: Date.now() + ROOM_LIFETIME_MS,
  };
  store.set(code, room);
  return room;
}

export async function findRoom(code: string): Promise<Room | undefined> {
  return getStore().get(code);
}

export async function findJoinableRoom(input: string) {
  // Waktu sekarang harus dibaca per permintaan, bukan saat prerender.
  await io();
  return checkRoomJoin(input, findRoom, Date.now());
}

// shortcut: hasil disimpan di Room dalam memori; ganti dengan roleplay_reports lewat Drizzle.
export async function saveRoleplayResult(
  code: string,
  result: RoleplayResult,
): Promise<void> {
  const room = getStore().get(code);
  if (room) room.result = result;
}

// shortcut: memperbarui hasil di memori; ganti dengan update roleplay_reports lewat Drizzle.
export async function updateRoleplayResult(
  code: string,
  patch: Partial<RoleplayResult>,
): Promise<boolean> {
  const room = getStore().get(code);
  if (!room?.result) return false;
  room.result = { ...room.result, ...patch };
  return true;
}

export async function listRooms(): Promise<Room[]> {
  return Array.from(getStore().values());
}
