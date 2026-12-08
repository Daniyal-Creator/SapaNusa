"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearner, getUnits } from "@/lib/db/learning";
import { getRoleplayCard } from "@/lib/db/roleplay-cards";
import { correctSentences } from "@/lib/ai/correct";
import type { LanguageCode } from "@/lib/languages";
import {
  alignCorrections,
  correctionSchema,
  type Correction,
} from "@/lib/tutor/correction";
import { saveRoleplayReport } from "@/lib/db/roleplay-reports";
import { createRoom, findRoom } from "@/lib/db/rooms";
import { countCompletedUnits, isGameUnlocked } from "@/lib/game/game-gates";
import { ROOM_PATHS, roleplayRoomPath } from "@/lib/game/room";
import { languageCodeSchema } from "@/lib/languages";

// Room Ruang Peran dibuka lewat Kode Room; kartu dipilih bersama setelah teman masuk.
export async function createRoleplayRoom(
  languageCode: LanguageCode,
  isCameraOn: boolean,
) {
  const parsedCode = languageCodeSchema.parse(languageCode);
  const learner = await getLearner();
  const completedUnits = countCompletedUnits(await getUnits(parsedCode));
  if (!isGameUnlocked("roleplay", completedUnits)) redirect("/main");

  const room = await createRoom({
    game: "roleplay",
    languageCode: parsedCode,
    hostId: learner.id,
  });
  redirect(roleplayRoomPath(room.code, isCameraOn === true));
}

const MAX_SAVED_LINES = 100;
const MAX_LINE_CHARACTERS = 500;

const finishSchema = z.object({
  roomCode: z.string().nullable(),
  cardId: z.string().min(1),
  outcome: z.enum(["completed", "forfeited"]),
  goalsCompleted: z.int().min(0),
  sentences: z
    .array(
      z.object({
        text: z.string().max(MAX_LINE_CHARACTERS),
        correction: correctionSchema.nullable(),
      }),
    )
    .max(MAX_SAVED_LINES),
  warningCount: z.int().min(0),
});

type OwnSentence = { text: string; correction: Correction | null };

// Bila AI gagal, kalimat yang belum dikoreksi tetap masuk laporan tanpa catatan, agar pemain tetap mendapat laporan dan XP.
async function completeCorrections(
  ownSentences: OwnSentence[],
  languageCode: LanguageCode,
): Promise<Correction[]> {
  const unchecked = ownSentences
    .filter(({ correction }) => correction === null)
    .map(({ text }) => text);
  const checked = await correctSentences(unchecked, languageCode).catch(() =>
    alignCorrections(unchecked, []),
  );
  let nextChecked = 0;
  return ownSentences.map(
    ({ correction }) => correction ?? checked[nextChecked++],
  );
}

export type FinishOutcome = { ok: true; reportPath: string } | { ok: false };

// Room Ruang Peran sudah ada untuk sesi berpasangan; Mode Latihan Solo membuat Room bot saat sesi selesai.
// Kalimat yang sudah dikoreksi selama sesi dipakai apa adanya; sisanya dikoreksi dalam satu panggilan AI.
export async function finishRoleplaySession(
  input: unknown,
): Promise<FinishOutcome> {
  const parsed = finishSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { roomCode, cardId, sentences: ownSentences, ...result } = parsed.data;

  const card = await getRoleplayCard(cardId);
  if (!card) return { ok: false };
  const learner = await getLearner();

  const existingRoom = roomCode ? await findRoom(roomCode) : undefined;
  const isPlayer = existingRoom?.playerIds.includes(learner.id) ?? !roomCode;
  if (roomCode && (existingRoom?.game !== "roleplay" || !isPlayer)) {
    return { ok: false };
  }
  const sentences = await completeCorrections(ownSentences, card.languageCode);
  const room =
    existingRoom ??
    (await createRoom({
      game: "roleplay",
      languageCode: card.languageCode,
      hostId: learner.id,
      cardId,
      isBot: true,
    }));

  await saveRoleplayReport(room.code, learner.id, { ...result, sentences });
  return { ok: true, reportPath: `${ROOM_PATHS.roleplay(room.code)}/laporan` };
}
