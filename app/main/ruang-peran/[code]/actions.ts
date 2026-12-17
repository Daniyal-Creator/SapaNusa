"use server";

import { z } from "zod";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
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
