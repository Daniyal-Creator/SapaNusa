"use server";

import { z } from "zod";
import { simulateOpponentCardChoice } from "@/lib/adapters/matchmaking";
import { getLearner, getUnits } from "@/lib/db/learning";
import { getRoleplayCard, getRoleplayCards } from "@/lib/db/roleplay-cards";
import { createRoom, findRoom, saveRoleplayResult } from "@/lib/db/rooms";
import { countCompletedUnits, isGameUnlocked } from "@/lib/game/game-gates";
import { ROOM_PATHS } from "@/lib/game/room";
import { resolveCardChoice } from "@/lib/game/roleplay-card-choice";
import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";
import { getLevelProgress } from "@/lib/xp";

const cardChoiceSchema = z.object({
  languageCode: z.enum(LANGUAGE_CODES as [LanguageCode, ...LanguageCode[]]),
  cardId: z.string().min(1),
});

export type CardChoiceOutcome =
  | { ok: true; roomCode: string; cardId: string; wasDrawn: boolean }
  | { ok: false };

// Kartu ditentukan server agar kedua pemain mendapat hasil yang sama (tech-spec: POST /api/roleplay/[code]/card).
export async function submitCardChoice(
  input: unknown,
): Promise<CardChoiceOutcome> {
  const parsed = cardChoiceSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { languageCode, cardId } = parsed.data;

  const learner = await getLearner();
  const targetLanguage = learner.targetLanguages.find(
    ({ code }) => code === languageCode,
  );
  const completedUnits = countCompletedUnits(await getUnits(languageCode));
  if (!targetLanguage || !isGameUnlocked("roleplay", completedUnits)) {
    return { ok: false };
  }

  const level = getLevelProgress(targetLanguage.xp).level;
  const cardIds = (await getRoleplayCards(languageCode, level)).map(
    ({ id }) => id,
  );
  if (!cardIds.includes(cardId)) return { ok: false };

  const result = resolveCardChoice(
    cardId,
    simulateOpponentCardChoice(cardIds, Math.random),
    Math.random,
  );
  const room = await createRoom({
    game: "roleplay",
    languageCode,
    hostId: learner.id,
    cardId: result.cardId,
  });
  return { ok: true, roomCode: room.code, ...result };
}

const MAX_SAVED_LINES = 100;

const finishSchema = z.object({
  roomCode: z.string().nullable(),
  cardId: z.string().min(1),
  outcome: z.enum(["completed", "forfeited"]),
  goalsCompleted: z.int().min(0),
  ownLines: z.array(z.string().max(500)).max(MAX_SAVED_LINES),
  correctionCount: z.int().min(0),
  warningCount: z.int().min(0),
});

export type FinishOutcome = { ok: true; reportPath: string } | { ok: false };

// Room Ruang Peran sudah ada untuk sesi berpasangan; Mode Latihan Solo membuat Room bot saat sesi selesai.
export async function finishRoleplaySession(
  input: unknown,
): Promise<FinishOutcome> {
  const parsed = finishSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { roomCode, cardId, ...result } = parsed.data;

  const card = await getRoleplayCard(cardId);
  if (!card) return { ok: false };
  const learner = await getLearner();

  const existingRoom = roomCode ? await findRoom(roomCode) : undefined;
  if (roomCode && existingRoom?.game !== "roleplay") return { ok: false };
  const room =
    existingRoom ??
    (await createRoom({
      game: "roleplay",
      languageCode: card.languageCode,
      hostId: learner.id,
      cardId,
      isBot: true,
    }));

  await saveRoleplayResult(room.code, result);
  return { ok: true, reportPath: `${ROOM_PATHS.roleplay(room.code)}/laporan` };
}
