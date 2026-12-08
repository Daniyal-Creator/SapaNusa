"use server";

import { z } from "zod";
import { getLearner } from "@/lib/db/learning";
import {
  markReportSavedToProfile,
  savePeerRating,
} from "@/lib/db/roleplay-reports";
import { peerRatingSchema } from "@/lib/game/peer-rating";

const roomCodeSchema = z.string().min(1);

export async function submitPeerRating(
  roomCode: unknown,
  rating: unknown,
): Promise<boolean> {
  const parsedCode = roomCodeSchema.safeParse(roomCode);
  const parsedRating = peerRatingSchema.safeParse(rating);
  if (!parsedCode.success || !parsedRating.success) return false;
  const learner = await getLearner();
  return savePeerRating(parsedCode.data, learner.id, parsedRating.data);
}

export async function saveReportToProfile(roomCode: unknown): Promise<boolean> {
  const parsedCode = roomCodeSchema.safeParse(roomCode);
  if (!parsedCode.success) return false;
  const learner = await getLearner();
  return markReportSavedToProfile(parsedCode.data, learner.id);
}
