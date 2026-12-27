"use server";

import { getLearner, getUnits } from "@/lib/db/learning";
import { createRoom, findJoinableRoom } from "@/lib/db/rooms";
import {
  countCompletedLessons,
  isGameUnlocked,
  REQUIRED_COMPLETED_LESSONS,
  type GameKind,
} from "@/lib/game/game-gates";
import { ROOM_PATHS } from "@/lib/game/room";
import {
  LANGUAGE_NAMES,
  languageCodeSchema,
  type LanguageCode,
} from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

export type OpenRoomResult =
  { ok: true; path: string } | { ok: false; error: string };

// Mengembalikan alamat Room alih-alih redirect, supaya Gerbang Nusantara bisa tertutup selama Room dibuat
// dan terbuka lagi ke halaman Main dengan pesan bila gagal.
async function openNewRoom(
  game: GameKind,
  languageCode: LanguageCode,
): Promise<OpenRoomResult> {
  const parsedCode = languageCodeSchema.parse(languageCode);
  const learner = await getLearner();
  const completedLessons = countCompletedLessons(await getUnits(parsedCode));
  // Gerbang diperiksa di server juga agar tombol yang dipanggil langsung tidak melewati syarat Pelajaran.
  if (!isGameUnlocked(game, completedLessons)) {
    return {
      ok: false,
      error: UI_TEXT.play.locked(
        REQUIRED_COMPLETED_LESSONS[game],
        LANGUAGE_NAMES[parsedCode],
      ),
    };
  }

  try {
    const room = await createRoom({
      game,
      languageCode: parsedCode,
      hostId: learner.id,
    });
    return { ok: true, path: ROOM_PATHS[game](room.code) };
  } catch {
    return { ok: false, error: UI_TEXT.gateTransition.createFailed };
  }
}

export async function openDuelRoom(
  languageCode: LanguageCode,
): Promise<OpenRoomResult> {
  return openNewRoom("duel", languageCode);
}

// Cari Partner Ruang Peran langsung membuka Ruang Tunggu; bahasa dan mode dipilih di sana.
export async function openRoleplayRoom(
  languageCode: LanguageCode,
): Promise<OpenRoomResult> {
  return openNewRoom("roleplay", languageCode);
}

export type FindRoomToJoinResult =
  | { ok: true; path: string; languageCode: LanguageCode }
  | { ok: false; error: string };

// Hanya mencari Room tanpa redirect, supaya kode yang salah tampil langsung di form,
// sedangkan kode yang benar dibuka lewat Gerbang Nusantara dengan warna bahasa Room tersebut.
export async function findRoomToJoin(
  code: string,
): Promise<FindRoomToJoinResult> {
  const result = await findJoinableRoom(String(code));
  if (!result.ok) {
    return { ok: false, error: UI_TEXT.play.joinErrors[result.error] };
  }
  return {
    ok: true,
    path: ROOM_PATHS[result.room.game](result.room.code),
    languageCode: result.room.languageCode,
  };
}
