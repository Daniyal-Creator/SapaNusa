"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearner, getUnits } from "@/lib/db/learning";
import { createRoom, findJoinableRoom } from "@/lib/db/rooms";
import { countCompletedUnits, isGameUnlocked } from "@/lib/game/game-gates";
import { ROOM_PATHS } from "@/lib/game/room";
import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const languageCodeSchema = z.enum(
  LANGUAGE_CODES as [LanguageCode, ...LanguageCode[]],
);

export type JoinRoomState = { error: string | null; code: string };

export async function createDuelRoom(languageCode: LanguageCode) {
  const parsedCode = languageCodeSchema.parse(languageCode);
  const learner = await getLearner();
  const completedUnits = countCompletedUnits(await getUnits(parsedCode));
  // Gerbang diperiksa di server juga agar tombol yang dipanggil langsung tidak melewati syarat Unit.
  if (!isGameUnlocked("duel", completedUnits)) redirect("/main");

  const room = await createRoom({
    game: "duel",
    languageCode: parsedCode,
    hostId: learner.id,
  });
  redirect(ROOM_PATHS.duel(room.code));
}

export async function joinRoom(
  _previous: JoinRoomState,
  formData: FormData,
): Promise<JoinRoomState> {
  const code = String(formData.get("code") ?? "");
  const result = await findJoinableRoom(code);
  if (!result.ok) {
    return { error: UI_TEXT.play.joinErrors[result.error], code };
  }
  redirect(ROOM_PATHS[result.room.game](result.room.code));
}
