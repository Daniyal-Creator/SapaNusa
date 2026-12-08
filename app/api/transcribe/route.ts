import { z } from "zod";
import { jsonData, jsonError } from "@/lib/api-response";
import { findCurrentUserId } from "@/lib/auth";
import { languageCodeSchema } from "@/lib/languages";
import { allowPaidServiceRequest } from "@/lib/rate-limit";
import { transcribeWithGroq } from "@/lib/speech/groq";
import { MAX_TRANSCRIPTION_HINT_CHARACTERS } from "@/lib/speech/transcription-hint";
import { audioFileSchema } from "@/lib/validators/audio";

const transcribeRequestSchema = z.object({
  audio: audioFileSchema,
  languageCode: languageCodeSchema,
  hint: z.string().trim().max(MAX_TRANSCRIPTION_HINT_CHARACTERS).optional(),
});

// Audio rekaman pelajar menjadi teks, untuk Soal Ucapan, Latihan AI, dan Mode Latihan Solo.
export async function POST(request: Request) {
  const userId = await findCurrentUserId();
  if (!userId) return jsonError("unauthorized");
  if (!allowPaidServiceRequest(userId)) return jsonError("rate-limited");

  const form = await request.formData().catch(() => null);
  const parsed = transcribeRequestSchema.safeParse({
    audio: form?.get("audio"),
    languageCode: form?.get("lang"),
    hint: form?.get("hint") ?? undefined,
  });
  if (!parsed.success) return jsonError("invalid-request");

  try {
    return jsonData({ transcript: await transcribeWithGroq(parsed.data) });
  } catch {
    return jsonError("service-failed");
  }
}
