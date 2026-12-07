"use server";

import { z } from "zod";
import { getLearner } from "@/lib/db/learning";
import { getRoleplayReport } from "@/lib/db/roleplay-reports";
import { updateRoleplayResult } from "@/lib/db/rooms";
import { peerRatingSchema } from "@/lib/game/peer-rating";

const roomCodeSchema = z.string().min(1);

async function ownsReport(roomCode: string) {
  const learner = await getLearner();
  return !!(await getRoleplayReport(roomCode, learner.id));
}

export async function submitPeerRating(
  roomCode: unknown,
  rating: unknown,
): Promise<boolean> {
  const parsedCode = roomCodeSchema.safeParse(roomCode);
  const parsedRating = peerRatingSchema.safeParse(rating);
  if (!parsedCode.success || !parsedRating.success) return false;
  if (!(await ownsReport(parsedCode.data))) return false;

  return updateRoleplayResult(parsedCode.data, {
    peerRating: parsedRating.data,
  });
}

export async function saveReportToProfile(roomCode: unknown): Promise<boolean> {
  const parsedCode = roomCodeSchema.safeParse(roomCode);
  if (!parsedCode.success || !(await ownsReport(parsedCode.data))) {
    return false;
  }
  return updateRoleplayResult(parsedCode.data, { isSavedToProfile: true });
}
