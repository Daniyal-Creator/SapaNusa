"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getLearner, getUnits } from "@/lib/db/learning";
import { getRoleplayCard } from "@/lib/db/roleplay-cards";
import { completeCorrections } from "@/lib/ai/correct";
import type { LanguageCode } from "@/lib/languages";
import { correctionSchema } from "@/lib/tutor/correction";
import { saveRoleplayReport } from "@/lib/db/roleplay-reports";
import { createRoom } from "@/lib/db/rooms";
import { countCompletedUnits, isGameUnlocked } from "@/lib/game/game-gates";
import { roleplayReportPath, roleplayRoomPath } from "@/lib/game/room";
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

export type FinishOutcome = { ok: true; reportPath: string } | { ok: false };

// Mode Latihan Solo membuat Room bot saat sesi selesai. Sesi berpasangan selesai lewat route finish-nya sendiri.
export async function finishSoloSession(
  input: unknown,
): Promise<FinishOutcome> {
  const parsed = finishSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { cardId, sentences: ownSentences, ...result } = parsed.data;

  const card = await getRoleplayCard(cardId);
  if (!card) return { ok: false };
  const learner = await getLearner();
  const sentences = await completeCorrections(ownSentences, card.languageCode);
  const room = await createRoom({
    game: "roleplay",
    languageCode: card.languageCode,
    hostId: learner.id,
    cardId,
    isBot: true,
  });

  await saveRoleplayReport(room.code, learner.id, { ...result, sentences });
  return { ok: true, reportPath: roleplayReportPath(room.code) };
}
