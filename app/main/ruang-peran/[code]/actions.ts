"use server";

import { z } from "zod";
import { getUnits } from "@/lib/db/learning";
import { getRoleplayCards, type RoleplayCard } from "@/lib/db/roleplay-cards";
import {
  changeWaitingRoomLanguage,
  removeWaitingRoomGuests,
} from "@/lib/db/rooms";
import { countCompletedUnits, isGameUnlocked } from "@/lib/game/game-gates";
import { getRoleplayAccess } from "@/lib/game/roleplay-access";
import {
  ROOM_GUEST_REMOVED_EVENT,
  ROOM_LANGUAGE_CHANGED_EVENT,
} from "@/lib/game/roleplay-lobby";
import { languageCodeSchema } from "@/lib/languages";
import {
  getRoomCardOffer,
  voteForRoomCard,
  type CardVoteOutcome,
} from "@/lib/db/roleplay-room";
import { CARD_CHOSEN_EVENT } from "@/lib/game/roleplay-card-choice";
import { broadcastToRoom } from "@/lib/realtime/broadcast";
import { announceRoomTaken } from "@/lib/realtime/play-invite-broadcasts";

const cardVoteSchema = z.object({
  roomCode: z.string().min(1),
  cardId: z.string().min(1),
});

export async function loadCardOffer(
  roomCode: string,
): Promise<RoleplayCard[] | null> {
  return (await getRoomCardOffer(String(roomCode))) ?? null;
}

// Kartu terpilih dikabarkan ke kedua pemain lewat channel Room, agar layar mereka menampilkan kartu yang sama.
export async function chooseRoomCard(input: unknown): Promise<CardVoteOutcome> {
  const parsed = cardVoteSchema.safeParse(input);
  if (!parsed.success) return { status: "rejected" };
  const { roomCode, cardId } = parsed.data;

  const outcome = await voteForRoomCard(roomCode, cardId);
  if (outcome.status === "chosen") {
    await broadcastToRoom(roomCode, [
      { name: CARD_CHOSEN_EVENT, payload: outcome.choice },
    ]);
    await announceRoomTaken(roomCode);
  }
  return outcome;
}

const languageChangeSchema = z.object({
  roomCode: z.string().min(1),
  languageCode: languageCodeSchema,
});

// Hanya pembuat Room yang bisa mengganti bahasa, dan hanya ke bahasa yang Ruang Perannya sudah terbuka untuknya.
// Teman yang sudah masuk diberi kabar lewat channel Room lalu memuat ulang Ruang Tunggu-nya.
export async function changeRoomLanguage(input: unknown): Promise<boolean> {
  const parsed = languageChangeSchema.safeParse(input);
  if (!parsed.success) return false;
  const { roomCode, languageCode } = parsed.data;
  const completedUnits = countCompletedUnits(await getUnits(languageCode));
  if (!isGameUnlocked("roleplay", completedUnits)) return false;

  const isChanged = await changeWaitingRoomLanguage(roomCode, languageCode);
  if (isChanged) {
    await broadcastToRoom(roomCode, [
      { name: ROOM_LANGUAGE_CHANGED_EVENT, payload: { languageCode } },
    ]);
  }
  return isChanged;
}

// Pembuat Room pindah ke mode Solo atau Matchmaking: teman yang masih di Room dikeluarkan dan diberi kabar.
export async function removeRoomGuests(roomCode: string): Promise<void> {
  const guestIds = await removeWaitingRoomGuests(String(roomCode));
  await broadcastToRoom(
    String(roomCode),
    guestIds.map((userId) => ({
      name: ROOM_GUEST_REMOVED_EVENT,
      payload: { userId },
    })),
  );
}

// Kartu untuk Mode Solo dipilih sendiri dari kartu sesuai Level pemain sebelum sesi dengan AI dimulai.
export async function loadSoloCards(
  languageCode: string,
): Promise<RoleplayCard[]> {
  const parsedCode = languageCodeSchema.safeParse(languageCode);
  if (!parsedCode.success) return [];
  const access = await getRoleplayAccess(parsedCode.data);
  if (!access.isUnlocked) return [];
  return getRoleplayCards(parsedCode.data, access.level);
}
