"use server";

import { z } from "zod";
import { switchRoomToPracticeBot } from "@/lib/db/rooms";

export async function playAgainstPracticeBot(code: unknown): Promise<boolean> {
  const parsed = z.string().min(1).safeParse(code);
  return parsed.success && switchRoomToPracticeBot(parsed.data);
}
